/**
 * Authentication API Routes Tests
 * 
 * Tests for custom authentication endpoints:
 * - POST /api/auth/login - Custom login with role validation
 * - POST /api/auth/logout - Custom logout with security logging
 * - GET /api/auth/refresh - Session refresh and validation
 * 
 * Requirements:
 * - 6.3 (Authentication within 2 seconds)
 * - 6.6 (Session management)
 */

import { describe, it, expect, jest, beforeEach, afterEach } from "@jest/globals";

// Mock dependencies
jest.mock("@/lib/auth", () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  auth: jest.fn(),
}));

jest.mock("@/lib/auth-helpers", () => ({
  getCurrentUser: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    securityEvent: {
      create: jest.fn(),
    },
  },
}));

import { POST as loginPOST } from "./login/route";
import { POST as logoutPOST, GET as logoutGET } from "./logout/route";
import { GET as refreshGET, POST as refreshPOST } from "./refresh/route";
import { signIn, signOut, auth } from "@/lib/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";
import { NextRequest } from "next/server";

describe("Authentication API Routes", () => {
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("POST /api/auth/login", () => {
    const createMockRequest = (body: object) => {
      return {
        json: async () => body,
        headers: new Map([
          ["x-forwarded-for", "127.0.0.1"],
          ["user-agent", "Test Agent"],
        ]),
      } as unknown as NextRequest;
    };

    it("should successfully authenticate user with valid credentials", async () => {
      const mockUser = {
        id: "user-123",
        email: "tenant@example.com",
        role: "TENANT",
        firstName: "John",
        lastName: "Doe",
        emailVerified: true,
        avatar: null,
      };

      // Mock successful authentication
      (signIn as jest.MockedFunction<typeof signIn>).mockResolvedValue(
        undefined as any
      );

      // Mock user lookup
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockUser
      );

      // Mock security event creation
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest({
        email: "tenant@example.com",
        password: "ValidPassword123!",
        role: "TENANT",
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.user.email).toBe("tenant@example.com");
      expect(data.user.role).toBe("TENANT");
      expect(data.dashboardUrl).toBe("/dashboard/tenant");
      expect(data.responseTime).toBeDefined();
      expect(data.responseTime).toBeLessThan(2000); // Requirement 6.3
    });

    it("should reject invalid email format", async () => {
      const request = createMockRequest({
        email: "invalid-email",
        password: "ValidPassword123!",
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("Validation error");
    });

    it("should reject empty password", async () => {
      const request = createMockRequest({
        email: "user@example.com",
        password: "",
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("Validation error");
    });

    it("should handle authentication failure", async () => {
      // Mock authentication failure
      (signIn as jest.MockedFunction<typeof signIn>).mockRejectedValue(
        new Error("Invalid email or password")
      );

      // Mock security event creation
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest({
        email: "user@example.com",
        password: "WrongPassword123!",
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("Authentication failed");
      expect(prisma.securityEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: "FAILED_LOGIN",
          }),
        })
      );
    });

    it("should log successful login security event", async () => {
      const mockUser = {
        id: "user-123",
        email: "user@example.com",
        role: "LANDLORD",
        firstName: "Jane",
        lastName: "Smith",
        emailVerified: true,
        avatar: null,
      };

      (signIn as jest.MockedFunction<typeof signIn>).mockResolvedValue(
        undefined as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockUser
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest({
        email: "user@example.com",
        password: "ValidPassword123!",
      });

      await loginPOST(request);

      expect(prisma.securityEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: "SUCCESSFUL_LOGIN",
            userId: "user-123",
            username: "user@example.com",
          }),
        })
      );
    });

    it("should accept optional role parameter", async () => {
      const mockUser = {
        id: "user-123",
        email: "admin@example.com",
        role: "ADMIN",
        firstName: "Admin",
        lastName: "User",
        emailVerified: true,
        avatar: null,
      };

      (signIn as jest.MockedFunction<typeof signIn>).mockResolvedValue(
        undefined as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockUser
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest({
        email: "admin@example.com",
        password: "AdminPass123!",
        role: "ADMIN",
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.user.role).toBe("ADMIN");
      expect(signIn).toHaveBeenCalledWith(
        "credentials",
        expect.objectContaining({
          role: "ADMIN",
        })
      );
    });
  });

  describe("POST /api/auth/logout", () => {
    const createMockRequest = () => {
      return {
        headers: new Map([
          ["x-forwarded-for", "127.0.0.1"],
          ["user-agent", "Test Agent"],
        ]),
      } as unknown as NextRequest;
    };

    it("should successfully logout authenticated user", async () => {
      const mockUser = {
        id: "user-123",
        email: "user@example.com",
        role: "TENANT",
        firstName: "John",
        lastName: "Doe",
        emailVerified: true,
        active: true,
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockUser as any
      );
      (signOut as jest.MockedFunction<typeof signOut>).mockResolvedValue(
        undefined as any
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest();
      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe("Logout successful");
      expect(data.responseTime).toBeDefined();
    });

    it("should reject logout when not authenticated", async () => {
      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        null
      );

      const request = createMockRequest();
      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("Not authenticated");
    });

    it("should log session termination security event", async () => {
      const mockUser = {
        id: "user-456",
        email: "test@example.com",
        role: "LANDLORD",
        firstName: "Test",
        lastName: "User",
        emailVerified: true,
        active: true,
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockUser as any
      );
      (signOut as jest.MockedFunction<typeof signOut>).mockResolvedValue(
        undefined as any
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest();
      await logoutPOST(request);

      expect(prisma.securityEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: "SESSION_TERMINATED",
            userId: "user-456",
            username: "test@example.com",
          }),
        })
      );
    });

    it("should handle GET request for logout", async () => {
      const mockUser = {
        id: "user-123",
        email: "user@example.com",
        role: "TENANT",
        firstName: "John",
        lastName: "Doe",
        emailVerified: true,
        active: true,
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockUser as any
      );
      (signOut as jest.MockedFunction<typeof signOut>).mockResolvedValue(
        undefined as any
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest();
      const response = await logoutGET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });

  describe("GET /api/auth/refresh", () => {
    const createMockRequest = () => {
      return {
        headers: new Map([
          ["x-forwarded-for", "127.0.0.1"],
          ["user-agent", "Test Agent"],
        ]),
      } as unknown as NextRequest;
    };

    it("should successfully refresh session for authenticated user", async () => {
      const mockSessionUser = {
        id: "user-123",
        email: "user@example.com",
        role: "TENANT",
        firstName: "John",
        lastName: "Doe",
        emailVerified: true,
        active: true,
      };

      const mockDbUser = {
        ...mockSessionUser,
        phoneVerified: true,
        lastLoginAt: new Date(),
      };

      const mockSession = {
        user: mockSessionUser,
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockSessionUser as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockDbUser
      );
      (auth as jest.MockedFunction<typeof auth>).mockResolvedValue(
        mockSession as any
      );

      const request = createMockRequest();
      const response = await refreshGET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.authenticated).toBe(true);
      expect(data.session.user.email).toBe("user@example.com");
      expect(data.dashboardUrl).toBe("/dashboard/tenant");
      expect(data.responseTime).toBeLessThan(2000); // Requirement 6.3
    });

    it("should reject refresh when not authenticated", async () => {
      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        null
      );

      const request = createMockRequest();
      const response = await refreshGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe("Not authenticated");
      expect(data.authenticated).toBe(false);
    });

    it("should reject refresh for inactive user account", async () => {
      const mockSessionUser = {
        id: "user-123",
        email: "inactive@example.com",
        role: "TENANT",
        firstName: "Inactive",
        lastName: "User",
        emailVerified: true,
        active: true,
      };

      const mockDbUser = {
        ...mockSessionUser,
        active: false, // Account is inactive in database
        phoneVerified: false,
        lastLoginAt: new Date(),
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockSessionUser as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockDbUser
      );
      (prisma.securityEvent.create as jest.MockedFunction<any>).mockResolvedValue(
        {}
      );

      const request = createMockRequest();
      const response = await refreshGET(request);
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error).toBe("Account inactive");
      expect(data.authenticated).toBe(false);

      // Should log suspicious activity
      expect(prisma.securityEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: "SUSPICIOUS_ACTIVITY",
          }),
        })
      );
    });

    it("should handle user not found scenario", async () => {
      const mockSessionUser = {
        id: "user-123",
        email: "deleted@example.com",
        role: "TENANT",
        firstName: "Deleted",
        lastName: "User",
        emailVerified: true,
        active: true,
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockSessionUser as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(null);

      const request = createMockRequest();
      const response = await refreshGET(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe("User not found");
      expect(data.authenticated).toBe(false);
    });

    it("should handle POST request for refresh", async () => {
      const mockSessionUser = {
        id: "user-123",
        email: "user@example.com",
        role: "TENANT",
        firstName: "John",
        lastName: "Doe",
        emailVerified: true,
        active: true,
      };

      const mockDbUser = {
        ...mockSessionUser,
        phoneVerified: true,
        lastLoginAt: new Date(),
      };

      const mockSession = {
        user: mockSessionUser,
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockSessionUser as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockDbUser
      );
      (auth as jest.MockedFunction<typeof auth>).mockResolvedValue(
        mockSession as any
      );

      const request = createMockRequest();
      const response = await refreshPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it("should return fresh user data from database", async () => {
      const mockSessionUser = {
        id: "user-123",
        email: "old@example.com",
        role: "TENANT",
        firstName: "OldFirst",
        lastName: "OldLast",
        emailVerified: false,
        active: true,
      };

      const mockDbUser = {
        id: "user-123",
        email: "new@example.com", // Updated email
        role: "LANDLORD", // Updated role
        firstName: "NewFirst", // Updated first name
        lastName: "NewLast", // Updated last name
        emailVerified: true, // Now verified
        phoneVerified: true,
        active: true,
        lastLoginAt: new Date(),
      };

      const mockSession = {
        user: mockSessionUser,
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      (getCurrentUser as jest.MockedFunction<typeof getCurrentUser>).mockResolvedValue(
        mockSessionUser as any
      );
      (prisma.user.findUnique as jest.MockedFunction<any>).mockResolvedValue(
        mockDbUser
      );
      (auth as jest.MockedFunction<typeof auth>).mockResolvedValue(
        mockSession as any
      );

      const request = createMockRequest();
      const response = await refreshGET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.session.user.email).toBe("new@example.com");
      expect(data.session.user.role).toBe("LANDLORD");
      expect(data.session.user.firstName).toBe("NewFirst");
      expect(data.session.user.emailVerified).toBe(true);
      expect(data.dashboardUrl).toBe("/dashboard/landlord");
    });
  });
});
