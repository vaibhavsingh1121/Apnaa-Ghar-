// Reset in-memory prisma mock before any test file is loaded
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('./test-utils/prisma-wrapper');
  if (mod && typeof mod.resetPrismaMock === 'function') {
    mod.resetPrismaMock();
  }
} catch (e) {
  // ignore if not running in test env or module not found
}
