import { PrismaClient } from '@prisma/client';

let prisma: any;

if (process.env.JEST_WORKER_ID) {
  // Use the test mock during Jest runs
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  prisma = require('../test-utils/prisma-mock').default;
} else {
  const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
  };

  prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
      log:
        process.env.NODE_ENV === 'development'
          ? ['query', 'error', 'warn']
          : ['error'],
    });

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
  }
}

export default prisma;