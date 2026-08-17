import { Response } from 'express';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { logger } from '../index';

export const errorHandler = (error: any, res: Response, statusCode: number = 500) => {
  logger.error('Error:', error);

  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Unique constraint violation' });
    }
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Resource not found' });
    }
  }

  res.status(statusCode).json({
    error: error.message || 'Internal Server Error',
  });
};
