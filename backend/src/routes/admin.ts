import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorHandler } from '../utils/errorHandler';
import { logger } from '../index';
import { AuthRequest, adminAuthMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// GET PENDING VERIFICATIONS
// ============================================
router.get('/verifications/pending', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', status = 'pending', type } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (status && status !== 'all') {
      if (type === 'id') {
        where.idVerificationStatus = status;
      } else if (type === 'card') {
        where.cardVerificationStatus = status;
      } else if (type === 'pin') {
        where.pinRequestStatus = status;
      } else if (type === 'card_purchase') {
        where.cardPurchaseStatus = status;
      } else {
        // Get all pending verifications
        where = {
          OR: [
            { idVerificationStatus: 'pending' },
            { cardVerificationStatus: 'pending' },
            { pinRequestStatus: 'pending' },
            { cardPurchaseStatus: 'pending' },
          ],
        };
      }
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
        idVerificationStatus: true,
        idFrontUrl: true,
        idBackUrl: true,
        cardVerificationStatus: true,
        cardFrontUrl: true,
        cardBackUrl: true,
        cardHolderName: true,
        pinRequestStatus: true,
        cardPurchaseStatus: true,
        primeCardVirtualCardNumber: true,
        createdAt: true,
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.user.count({ where });

    res.json({
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// APPROVE VERIFICATION
// ============================================
router.post('/verifications/approve', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, type } = req.body; // type: 'id', 'card', 'pin', 'card_purchase'

    if (!userId || !type) {
      return res.status(400).json({ error: 'User ID and type required' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let updateData: any = {};
    let accountActive = true;

    if (type === 'id') {
      updateData.idVerificationStatus = 'approved';
      updateData.idVerifiedAt = new Date();
    } else if (type === 'card') {
      updateData.cardVerificationStatus = 'approved';
      updateData.cardVerifiedAt = new Date();
    } else if (type === 'pin') {
      updateData.pinRequestStatus = 'approved';
      updateData.pinApprovedAt = new Date();
    } else if (type === 'card_purchase') {
      updateData.cardPurchaseStatus = 'approved';
      updateData.primeCardApprovedAt = new Date();
    }

    // Check if all verifications are approved
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    // Check if account should be activated
    if (
      updatedUser.idVerificationStatus === 'approved' &&
      updatedUser.cardVerificationStatus === 'approved' &&
      updatedUser.pinRequestStatus === 'approved' &&
      updatedUser.cardPurchaseStatus === 'approved'
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { accountStatus: 'active' },
      });
      accountActive = true;
    }

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: `${type}_approved`,
        resourceType: 'user_verification',
        resourceId: userId,
        adminId: req.adminId,
        userId,
        details: JSON.stringify({ type, approvedAt: new Date() }),
        ipAddress: req.ip,
      },
    });

    // Send notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'verification_approved',
        title: 'Verification Approved',
        message: `Your ${type} verification has been approved!`,
      },
    });

    logger.info(`Admin ${req.adminId} approved ${type} verification for user ${userId}`);

    res.json({
      message: `${type} verification approved`,
      accountActive,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// REJECT VERIFICATION
// ============================================
router.post('/verifications/reject', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, type, reason } = req.body; // type: 'id', 'card', 'pin', 'card_purchase'

    if (!userId || !type || !reason) {
      return res.status(400).json({ error: 'User ID, type, and reason required' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let updateData: any = {};

    if (type === 'id') {
      updateData.idVerificationStatus = 'rejected';
      updateData.idVerificationRejectionReason = reason;
    } else if (type === 'card') {
      updateData.cardVerificationStatus = 'rejected';
      updateData.cardVerificationRejectionReason = reason;
    } else if (type === 'pin') {
      updateData.pinRequestStatus = 'rejected';
      updateData.pinRequestRejectionReason = reason;
    } else if (type === 'card_purchase') {
      updateData.cardPurchaseStatus = 'rejected';
      updateData.cardPurchaseRejectionReason = reason;
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: `${type}_rejected`,
        resourceType: 'user_verification',
        resourceId: userId,
        adminId: req.adminId,
        userId,
        details: JSON.stringify({ type, reason, rejectedAt: new Date() }),
        ipAddress: req.ip,
      },
    });

    // Send notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'verification_rejected',
        title: 'Verification Rejected',
        message: `Your ${type} verification was rejected. Reason: ${reason}`,
      },
    });

    logger.info(`Admin ${req.adminId} rejected ${type} verification for user ${userId}`);

    res.json({
      message: `${type} verification rejected`,
      reason,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// CREDIT USER BALANCE (ADMIN ONLY)
// ============================================
router.post('/balance/credit', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, amount, reason } = req.body;

    if (!userId || !amount || !reason) {
      return res.status(400).json({ error: 'User ID, amount, and reason required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const balanceBefore = user.balance;
    const balanceAfter = user.balance + BigInt(Math.round(amount * 100)) / BigInt(100);

    // Update balance
    await prisma.user.update({
      where: { id: userId },
      data: { balance: balanceAfter },
    });

    // Log balance change
    await prisma.balanceChange.create({
      data: {
        userId,
        changeType: 'credit',
        amount,
        reason,
        adminId: req.adminId,
        balanceBefore: parseFloat(balanceBefore.toString()),
        balanceAfter: parseFloat(balanceAfter.toString()),
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'balance_credited',
        resourceType: 'balance',
        resourceId: userId,
        adminId: req.adminId,
        userId,
        details: JSON.stringify({ amount, reason, balanceBefore, balanceAfter }),
        ipAddress: req.ip,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'balance_changed',
        title: 'Balance Updated',
        message: `Your account has been credited with $${amount}. Reason: ${reason}`,
      },
    });

    logger.info(`Admin ${req.adminId} credited $${amount} to user ${userId}`);

    res.json({
      message: 'Balance credited successfully',
      userId,
      amount,
      balanceBefore: parseFloat(balanceBefore.toString()),
      balanceAfter: parseFloat(balanceAfter.toString()),
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// DEBIT USER BALANCE (ADMIN ONLY)
// ============================================
router.post('/balance/debit', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, amount, reason } = req.body;

    if (!userId || !amount || !reason) {
      return res.status(400).json({ error: 'User ID, amount, and reason required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userBalance = parseFloat(user.balance.toString());
    if (userBalance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const balanceBefore = user.balance;
    const balanceAfter = user.balance - BigInt(Math.round(amount * 100)) / BigInt(100);

    // Update balance
    await prisma.user.update({
      where: { id: userId },
      data: { balance: balanceAfter },
    });

    // Log balance change
    await prisma.balanceChange.create({
      data: {
        userId,
        changeType: 'debit',
        amount,
        reason,
        adminId: req.adminId,
        balanceBefore: parseFloat(balanceBefore.toString()),
        balanceAfter: parseFloat(balanceAfter.toString()),
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'balance_debited',
        resourceType: 'balance',
        resourceId: userId,
        adminId: req.adminId,
        userId,
        details: JSON.stringify({ amount, reason, balanceBefore, balanceAfter }),
        ipAddress: req.ip,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId,
        type: 'balance_changed',
        title: 'Balance Updated',
        message: `Your account has been debited with $${amount}. Reason: ${reason}`,
      },
    });

    logger.info(`Admin ${req.adminId} debited $${amount} from user ${userId}`);

    res.json({
      message: 'Balance debited successfully',
      userId,
      amount,
      balanceBefore: parseFloat(balanceBefore.toString()),
      balanceAfter: parseFloat(balanceAfter.toString()),
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// GET ALL USERS
// ============================================
router.get('/users', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', status = 'all', search } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (status && status !== 'all') {
      where.accountStatus = status;
    }

    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { firstName: { contains: search as string, mode: 'insensitive' } },
        { lastName: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
        accountStatus: true,
        balance: true,
        isSuspended: true,
        isFrozen: true,
        createdAt: true,
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.user.count({ where });

    res.json({
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// GET USER DETAILS
// ============================================
router.get('/users/:userId', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
        dateOfBirth: true,
        idVerificationStatus: true,
        cardVerificationStatus: true,
        pinRequestStatus: true,
        cardPurchaseStatus: true,
        accountStatus: true,
        balance: true,
        isSuspended: true,
        isFrozen: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// GET AUDIT LOGS
// ============================================
router.get('/audit-logs', adminAuthMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', action, userId } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (action) {
      where.action = action;
    }

    if (userId) {
      where.userId = userId;
    }

    const logs = await prisma.auditLog.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.auditLog.count({ where });

    res.json({
      data: logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

export default router;
