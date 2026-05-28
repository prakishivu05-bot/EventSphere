import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import RefreshToken from '../models/refresh_token.model.js';

// ─── Token Helpers ───────────────────────────────────────────────────────────

const generateAccessToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'eventsphere_access_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'eventsphere_refresh_secret',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/auth',
};

// ─── @desc    Register a new user
// ─── @route   POST /api/auth/register
// ─── @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const allowedRoles = ['STUDENT', 'VOLUNTEER', 'ATTENDEE', 'ORGANIZER'];
    const assignedRole = allowedRoles.includes(role) ? role : 'STUDENT';

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      verificationToken,
      isVerified: false,
    });

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshTokenValue = generateRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({ userId: user.id, token: refreshTokenValue, expiresAt });

    res.cookie('refreshToken', refreshTokenValue, REFRESH_COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Please verify your email.',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
      // In production this would be emailed; returned here for dev convenience
      _dev_verificationToken: process.env.NODE_ENV !== 'production' ? verificationToken : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Login user
// ─── @route   POST /api/auth/login
// ─── @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.validatePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshTokenValue = generateRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({ userId: user.id, token: refreshTokenValue, expiresAt });

    res.cookie('refreshToken', refreshTokenValue, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Logout user – revoke refresh token & clear cookie
// ─── @route   POST /api/auth/logout
// ─── @access  Private
export const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      await RefreshToken.update({ isRevoked: true }, { where: { token } });
    }

    res.clearCookie('refreshToken', { path: '/api/auth' });

    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Rotate refresh token → issue new access + refresh tokens
// ─── @route   POST /api/auth/refresh-token
// ─── @access  Public (cookie-based)
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token provided.' });
    }

    // Verify JWT signature
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'eventsphere_refresh_secret');
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
    }

    const storedToken = await RefreshToken.findOne({ where: { token } });

    if (!storedToken) {
      return res.status(401).json({ success: false, message: 'Refresh token not recognised.' });
    }

    // Replay attack detection: if already revoked, nuke ALL sessions for this user
    if (storedToken.isRevoked) {
      await RefreshToken.update({ isRevoked: true }, { where: { userId: decoded.id } });
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({
        success: false,
        message: 'Token reuse detected. All sessions have been revoked for security. Please log in again.',
      });
    }

    if (new Date() > storedToken.expiresAt) {
      await storedToken.update({ isRevoked: true });
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return res.status(401).json({ success: false, message: 'Refresh token has expired. Please log in again.' });
    }

    // Revoke old token (rotation)
    await storedToken.update({ isRevoked: true });

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    // Issue new token pair
    const newAccessToken = generateAccessToken(user.id, user.role);
    const newRefreshTokenValue = generateRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({ userId: user.id, token: newRefreshTokenValue, expiresAt });

    res.cookie('refreshToken', newRefreshTokenValue, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      accessToken: newAccessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, isVerified: user.isVerified },
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Verify email using token
// ─── @route   GET /api/auth/verify-email/:token
// ─── @access  Public
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ where: { verificationToken: token } });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification link.' });
    }

    await user.update({ isVerified: true, verificationToken: null });

    return res.status(200).json({ success: true, message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Initiate forgot password flow
// ─── @route   POST /api/auth/forgot-password
// ─── @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const user = await User.findOne({ where: { email } });

    // Always respond success to prevent email enumeration attacks
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If that email is registered, a password reset link has been sent.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpires,
    });

    // In production: send email with reset link
    // For dev convenience, return the token in the response
    return res.status(200).json({
      success: true,
      message: 'If that email is registered, a password reset link has been sent.',
      _dev_resetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Reset password using token
// ─── @route   POST /api/auth/reset-password/:token
// ─── @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findOne({ where: { resetPasswordToken: token } });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset link.' });
    }

    if (new Date() > user.resetPasswordExpires) {
      return res.status(400).json({ success: false, message: 'Password reset link has expired. Please request a new one.' });
    }

    await user.update({
      password,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    // Revoke all refresh tokens for security after password change
    await RefreshToken.update({ isRevoked: true }, { where: { userId: user.id } });
    res.clearCookie('refreshToken', { path: '/api/auth' });

    return res.status(200).json({ success: true, message: 'Password reset successfully. Please log in with your new password.' });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get current authenticated user
// ─── @route   GET /api/auth/me
// ─── @access  Private
export const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isVerified: req.user.isVerified,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
