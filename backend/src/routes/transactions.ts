import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorHandler } from '../utils/errorHandler';
import { logger } from '../index';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// SEND MONEY (REQUIRES PIN)
// ============================================
router.post('/send', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { recipientEmail, amount, pin, description } = req.body;

    if (!recipientEmail || !amount || !pin) {
      return res.status(400).json({ error: 'Recipient email, amount, and PIN required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    // Get sender
    const sender = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!sender) {
      return res.status(404).json({ error: 'Sender not found' });
    }

    if (sender.accountStatus !== 'active') {
      return res.status(400).json({ error: 'Account is not active' });
    }

    if (sender.isFrozen || sender.isSuspended) {
      return res.status(400).json({ error: 'Account is frozen or suspended' });
    }

    // Verify PIN
    const { comparePin } = require('../utils/bcrypt');
    const isPinValid = await comparePin(pin, sender.pinHash || '');
    if (!isPinValid) {
      return res.status(401).json({ error: 'Invalid PIN' });
    }

    // Get recipient
    const recipient = await prisma.user.findUnique({ where: { email: recipientEmail } });
    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    // Check balance
    const senderBalance = parseFloat(sender.balance.toString());
    if (senderBalance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        transactionType: 'send',
        senderId: req.userId || '',
        recipientId: recipient.id,
        amount,
        status: 'completed',
        pinVerified: true,
        description,
        completedAt: new Date(),
      },
    });

    // Update balances
    await prisma.user.update({
      where: { id: req.userId },
      data: { balance: sender.balance - BigInt(Math.round(amount * 100)) / BigInt(100) },
    });

    await prisma.user.update({
      where: { id: recipient.id },
      data: { balance: recipient.balance + BigInt(Math.round(amount * 100)) / BigInt(100) },
    });

    // Create notifications
    await prisma.notification.create({
      data: {
        userId: req.userId || '',
        type: 'transaction',
        title: 'Money Sent',
        message: `You sent $${amount} to ${recipient.email}`,
      },
    });

    await prisma.notification.create({
      data: {
        userId: recipient.id,
        type: 'transaction',
        title: 'Money Received',
        message: `You received $${amount} from ${sender.email}`,
      },
    });

    logger.info(`Transaction: $${amount} from ${sender.email} to ${recipient.email}`);

    res.json({
      message: 'Money sent successfully',
      transaction,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// GET TRANSACTION HISTORY
// ============================================
router.get('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip = (pageNum - 1) * limitNum;

    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [
          { senderId: req.userId },
          { recipientId: req.userId },
        ],
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.transaction.count({
      where: {
        OR: [
          { senderId: req.userId },
          { recipientId: req.userId },
        ],
      },
    });

    res.json({
      data: transactions,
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
