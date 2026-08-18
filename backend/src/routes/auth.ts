import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { generateToken } from '../utils/jwt';
import { errorHandler } from '../utils/errorHandler';
import { logger } from '../index';
import { AuthRequest, authMiddleware, adminAuthMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// USER REGISTRATION
// ============================================
router.post('/register', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, firstName, lastName, phoneNumber, country, dateOfBirth } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phoneNumber,
        country,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      },
    });

    // Generate token
    const token = generateToken(user.id, false);

    logger.info(`User registered: ${email}`);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// USER LOGIN
// ============================================
router.post('/login', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user.id, false);

    logger.info(`User logged in: ${email}`);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: user.accountStatus,
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// FORGOT PASSWORD
// ============================================
router.post('/forgot-password', async (req: AuthRequest, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email required' });
    }

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = generateToken(user.id, false);

    // In production, send email with reset link
    logger.info(`Password reset requested for: ${email}`);

    res.json({
      message: 'Password reset link sent to email',
      resetToken, // In production, don't return this
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// RESET PASSWORD
// ============================================
router.post('/reset-password', async (req: AuthRequest, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password required' });
    }

    // In production, verify the reset token
    // For now, extract userId from token
    const decoded = require('../utils/jwt').decodeToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Invalid reset token' });
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: decoded.userId },
      data: { password: hashedPassword },
    });

    logger.info(`Password reset for user: ${decoded.userId}`);

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// ADMIN REGISTRATION
// ============================================
router.post('/admin-register', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, firstName, lastName, secretAdminKey } = req.body;

    // Verify admin registration key (in production, use environment variable)
    if (secretAdminKey !== process.env.ADMIN_REGISTRATION_KEY) {
      return res.status(403).json({ error: 'Invalid admin registration key' });
    }

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if admin exists
    const existingAdmin = await prisma.admin.findUnique({ where: { email } });
    if (existingAdmin) {
      return res.status(409).json({ error: 'Admin already exists' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create admin
    const admin = await prisma.admin.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'support',
        permissions: ['view_users', 'view_transactions', 'verify_documents'],
      },
    });

    // Generate token
    const token = generateToken(admin.id, true);

    logger.info(`Admin registered: ${email}`);

    res.status(201).json({
      message: 'Admin registered successfully',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// ADMIN LOGIN
// ============================================
router.post('/admin-login', async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find admin
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ error: 'Admin account is inactive' });
    }

    if (admin.isLockedOut && admin.lockedOutUntil && new Date() < admin.lockedOutUntil) {
      return res.status(423).json({ error: 'Admin account is locked. Try again later.' });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, admin.password);
    if (!isPasswordValid) {
      // Increment login attempts
      let newLoginAttempts = admin.loginAttempts + 1;
      let isLockedOut = false;
      let lockedOutUntil = null;

      if (newLoginAttempts >= 5) {
        isLockedOut = true;
        lockedOutUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      }

      await prisma.admin.update({
        where: { id: admin.id },
        data: { loginAttempts: newLoginAttempts, isLockedOut, lockedOutUntil },
      });

      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Reset login attempts on successful login
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        loginAttempts: 0,
        isLockedOut: false,
        lastLoginAt: new Date(),
        lastLoginIp: req.ip,
      },
    });

    // Generate token
    const token = generateToken(admin.id, true);

    logger.info(`Admin logged in: ${email}`);

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// LOGOUT
// ============================================
router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    // Token invalidation would be handled by client-side token removal
    // In production, implement token blacklist/revocation
    logger.info(`User logged out: ${req.userId}`);
    res.json({ message: 'Logout successful' });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// REFRESH TOKEN
// ============================================
router.post('/refresh-token', async (req: AuthRequest, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token required' });
    }

    // Decode token to get user info
    const decoded = require('../utils/jwt').decodeToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Generate new token
    const newToken = generateToken(decoded.userId, decoded.isAdmin);

    res.json({
      message: 'Token refreshed',
      token: newToken,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

export default router;
