import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorHandler } from '../utils/errorHandler';
import { logger } from '../index';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// GET USER PROFILE
// ============================================
router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
        dateOfBirth: true,
        accountStatus: true,
        balance: true,
        idVerificationStatus: true,
        cardVerificationStatus: true,
        pinRequestStatus: true,
        cardPurchaseStatus: true,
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
// UPDATE USER PROFILE
// ============================================
router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { firstName, lastName, phoneNumber, country } = req.body;

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        phoneNumber: phoneNumber || undefined,
        country: country || undefined,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
      },
    });

    logger.info(`User profile updated: ${req.userId}`);

    res.json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// UPLOAD ID VERIFICATION
// ============================================
router.post('/upload-id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { idFrontUrl, idBackUrl } = req.body;

    if (!idFrontUrl || !idBackUrl) {
      return res.status(400).json({ error: 'ID front and back images required' });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        idFrontUrl,
        idBackUrl,
        idVerificationStatus: 'pending',
      },
      select: {
        id: true,
        idVerificationStatus: true,
      },
    });

    logger.info(`User uploaded ID: ${req.userId}`);

    res.json({
      message: 'ID uploaded successfully. Awaiting admin review.',
      user,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// UPLOAD CARD VERIFICATION
// ============================================
router.post('/upload-card', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { cardFrontUrl, cardBackUrl, cardNumber, cardExpiry, cardCvv, cardHolderName, cardBillingAddress } = req.body;

    if (!cardFrontUrl || !cardBackUrl || !cardNumber || !cardExpiry || !cardCvv || !cardHolderName) {
      return res.status(400).json({ error: 'All card details required' });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        cardFrontUrl,
        cardBackUrl,
        cardNumber, // In production, encrypt this
        cardExpiry,
        cardCvv, // In production, encrypt this - NEVER store plaintext CVV
        cardHolderName,
        cardBillingAddress,
        cardVerificationStatus: 'pending',
      },
      select: {
        id: true,
        cardVerificationStatus: true,
      },
    });

    logger.info(`User uploaded card: ${req.userId}`);

    res.json({
      message: 'Card uploaded successfully. Awaiting admin review.',
      user,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// REQUEST 4-DIGIT PIN
// ============================================
router.post('/request-pin', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { pin } = req.body;

    if (!pin || pin.length !== 4 || isNaN(parseInt(pin))) {
      return res.status(400).json({ error: 'PIN must be 4 digits' });
    }

    const { hashPin } = require('../utils/bcrypt');
    const hashedPin = await hashPin(pin);

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: {
        pinHash: hashedPin,
        pinRequestStatus: 'pending',
      },
      select: {
        id: true,
        pinRequestStatus: true,
      },
    });

    logger.info(`User requested PIN: ${req.userId}`);

    res.json({
      message: 'PIN request submitted. Awaiting admin approval.',
      user,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// REQUEST PRIME WALLET CARD PURCHASE
// ============================================
router.post('/request-card-purchase', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { cardType } = req.body; // "virtual", "physical", "both"

    if (!cardType) {
      return res.status(400).json({ error: 'Card type required' });
    }

    // Check if user has completed all verifications
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (
      user.idVerificationStatus !== 'approved' ||
      user.cardVerificationStatus !== 'approved' ||
      user.pinRequestStatus !== 'approved'
    ) {
      return res.status(400).json({ error: 'Complete ID, card, and PIN verification first' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.userId },
      data: {
        cardPurchaseStatus: 'pending',
      },
      select: {
        id: true,
        cardPurchaseStatus: true,
      },
    });

    logger.info(`User requested card purchase: ${req.userId}`);

    res.json({
      message: 'Prime Wallet Card purchase request submitted. Awaiting admin review.',
      user: updatedUser,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// GET VERIFICATION STATUS
// ============================================
router.get('/verification-status', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        idVerificationStatus: true,
        idVerificationRejectionReason: true,
        cardVerificationStatus: true,
        cardVerificationRejectionReason: true,
        pinRequestStatus: true,
        pinRequestRejectionReason: true,
        cardPurchaseStatus: true,
        cardPurchaseRejectionReason: true,
        accountStatus: true,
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

export default router;
