// Wrapper around the in-memory prisma mock to provide a stable module for Jest
// and to expose reset functionality.
// Re-export the mock as default and named exports for reset.

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mock = require('./prisma-mock');

const prisma = mock.default || mock;
const resetPrismaMock = mock.resetPrismaMock || (() => {});

export { resetPrismaMock };
export default prisma;
