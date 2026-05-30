export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return 200 anyway to prevent email enumeration
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    // Generate reset token (1 hour TTL)
    const resetToken = jwt.sign(
      { id: user.id }, 
      process.env.JWT_RESET_SECRET || 'fallback_reset_secret', 
      { expiresIn: '1h' }
    );

    // Mock sending email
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
