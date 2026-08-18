import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { errorHandler } from '../utils/errorHandler';
import { logger } from '../index';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// GET CARD DETAILS
// ============================================
router.get('/details', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const card = await prisma.primeCard.findUnique({
      where: { userId: req.userId },
    });

    if (!card) {
      return res.json({ message: 'No card yet', card: null });
    }

    res.json(card);
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// FREEZE CARD
// ============================================
router.post('/freeze', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const card = await prisma.primeCard.findUnique({
      where: { userId: req.userId },
    });

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const updatedCard = await prisma.primeCard.update({
      where: { id: card.id },
      data: {
        cardStatus: 'frozen',
        frozenAt: new Date(),
      },
    });

    logger.info(`Card frozen for user: ${req.userId}`);

    res.json({
      message: 'Card frozen successfully',
      card: updatedCard,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

// ============================================
// UNFREEZE CARD
// ============================================
router.post('/unfreeze', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const card = await prisma.primeCard.findUnique({
      where: { userId: req.userId },
    });

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const updatedCard = await prisma.primeCard.update({
      where: { id: card.id },
      data: {
        cardStatus: 'active',
        frozenAt: null,
      },
    });

    logger.info(`Card unfrozen for user: ${req.userId}`);

    res.json({
      message: 'Card unfrozen successfully',
      card: updatedCard,
    });
  } catch (error) {
    errorHandler(error, res, 500);
  }
});

export default router;
