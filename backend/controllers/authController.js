const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── Generate JWT token ───────────────────────────────────────────────────────
const generateToken = (userId, remember = false) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: remember ? '30d' : (process.env.JWT_EXPIRE || '7d') }
  );
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, contact, address, password, confirmPassword } = req.body;

    // Password match
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    // Check existing user
    const existingUser = await User.findOne({ $or: [{ email }, { contact }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email
          ? 'Email is already registered.'
          : 'Contact number is already registered.'
      });
    }

    // Create user
    const user = await User.create({ firstName, lastName, email, contact, address, password });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        contact: user.contact,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { identifier, password, rememberMe } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please provide credentials.' });
    }

    // Find user by email or contact
    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { contact: identifier }]
    }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken(user._id, rememberMe);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        contact: user.contact,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email.' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = { code: otp, expiresAt };
    await user.save();

    // Send OTP via email.
    // Requires SMTP config in .env / environment:
    // EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM (optional)
    const nodemailer = require('nodemailer');

    const smtpHost = process.env.EMAIL_HOST;
    const smtpUser = process.env.EMAIL_USER;
    const smtpPort = process.env.EMAIL_PORT;
    const smtpPass = process.env.EMAIL_PASS;

    const missing = [
      !smtpHost ? 'EMAIL_HOST' : null,
      !smtpUser ? 'EMAIL_USER' : null,
      !smtpPort ? 'EMAIL_PORT' : null,
      !smtpPass ? 'EMAIL_PASS' : null,
    ].filter(Boolean);

    if (missing.length) {
      const errMsg = `Email is not configured. Missing: ${missing.join(', ')}. Set these in backend/.env.`;
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP.',
        error: errMsg,
      });
    }

    const portNum = Number(smtpPort);
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(portNum) ? portNum : 587,
      secure: portNum === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const from = process.env.EMAIL_FROM || smtpUser;

    try {
      await transporter.verify();
      await transporter.sendMail({
        from,
        to: email,
        subject: 'Your FarmAI OTP Code',
        text: `Your OTP code is: ${otp}. It will expire in 10 minutes.`,
      });
    } catch (mailErr) {
      const details = mailErr?.response?.message || mailErr?.message || 'Unknown email transport error';
      console.error('Nodemailer error:', details);
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP.',
        error: details,
      });
    }

    // Avoid leaking OTP back to client.
    res.json({
      success: true,
      message: 'OTP sent successfully! Check your email.'
    });
  } catch (error) {
    console.error('ForgotPassword OTP error:', error);

    // Make SMTP/transport errors visible to frontend while still avoiding OTP leakage.
    const details = error?.response?.message || error?.message || 'Unknown error';

    res.status(500).json({
      success: false,
      message: `Failed to send OTP: ${details}`,
      error: details,
    });
  }
};

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────────
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !user.otp?.code) {
      return res.status(400).json({ success: false, message: 'Invalid request.' });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP.' });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(400).json({ success: false, message: 'OTP has expired.' });
    }

    res.json({ success: true, message: 'OTP verified.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
};

// ─── POST /api/auth/reset-password ───────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !user.otp?.code || user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid reset request.' });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(400).json({ success: false, message: 'OTP has expired.' });
    }

    user.password = newPassword;
    user.otp = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Password reset failed.' });
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
