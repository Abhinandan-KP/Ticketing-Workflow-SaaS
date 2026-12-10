import { PrismaClient } from '@prisma/client';

// Singleton: poore app mein sirf EK PrismaClient
export const prisma = new PrismaClient();