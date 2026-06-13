import '@testing-library/jest-dom';
import { resetPrismaMock } from './test-utils/prisma-mock';

// Clear in-memory prisma mock before each test file to avoid shared state
beforeEach(() => {
	try {
		// Ensure module cache is cleared so tests get a fresh mock instance
		// `jest.resetModules()` reloads required modules the next time they're imported.
		// This helps avoid cross-test pollution from cached state.
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		if (typeof (global as any).jest !== 'undefined' && typeof (global as any).jest.resetModules === 'function') {
			(global as any).jest.resetModules();
		}
		resetPrismaMock();
	} catch (e) {
		// ignore if mock not present
	}
});

// Also reset immediately when this setup file runs to ensure a clean state
try {
	resetPrismaMock();
} catch (e) {
	// ignore
}
