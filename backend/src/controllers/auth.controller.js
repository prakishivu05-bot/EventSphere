import prisma from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwt.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (role && role === 'ADMIN') {
      return res.status(403).json({ message: 'Cannot register as admin' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    
    // Create user but unverified initially
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash,
        role: role || 'USER',
        is_verified: false,
      }
    });

    // Mock OTP logic for demonstration
    const otp = '123456'; 
    console.log(`Sending OTP ${otp} to ${email}`);

    res.status(201).json({ message: 'User registered successfully. Please verify OTP.', userId: user.id });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    // Assuming '123456' is the valid OTP for now
    if (otp !== '123456') {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    await prisma.user.update({
      where: { email },
      data: { is_verified: true }
    });

    res.json({ message: 'Email verified successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Verification error', error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Invalid credentials or inactive account' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.is_verified) {
      return res.status(403).json({ message: 'Please verify your email first' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() }
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({ accessToken, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Login error', error: err.message });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refresh_token;
    if (!token) return res.status(401).json({ message: 'No refresh token provided' });

    const decoded = verifyToken(token, process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret');
    if (!decoded) return res.status(403).json({ message: 'Invalid refresh token' });

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(500).json({ message: 'Token refresh error', error: err.message });
  }
};

export const logout = (req, res) => {
  res.clearCookie('refresh_token');
  res.json({ message: 'Logged out successfully' });
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const resetToken = jwt.sign(
      { id: user.id }, 
      process.env.JWT_RESET_SECRET || 'fallback_reset_secret', 
      { expiresIn: '1h' }
    );

    console.log(`Sending password reset link to ${email}: /reset-password?token=${resetToken}`);
    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    res.status(500).json({ message: 'Error processing forgot password request', error: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    const decoded = verifyToken(token, process.env.JWT_RESET_SECRET || 'fallback_reset_secret');
    if (!decoded) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const password_hash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: decoded.id },
      data: { password_hash }
    });

    res.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting password', error: err.message });
  }
};

