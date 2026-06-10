/**
 * Unit Tests for Landlord Registration Endpoint
 * 
 * Tests Requirements:
 * - 7.3 (Landlord registration with documents)
 * - 7.5 (Email and phone validation)
 * - 7.6 (Duplicate detection)
 */

import { POST } from "./route";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import * as passwordLib from "@/lib/password";
import * as tokensLib from "@/lib/tokens";
import * as storageLib from "@/lib/storage";

// Mock dependencies
jest.mock("@/lib/prisma", () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    document: {
      create: jest.fn(),
    },
    verificationRequest: {
      create: jest.fn(),
    },
    referral: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

jest.mock("@/lib/password");
jest.mock("@/lib/tokens");
jest.mock("@/lib/storage");

describe("POST /api/auth/register/landlord", () => {
  const mockUserId = "test-user-id-123";
  const mockDocumentUrl = "https://s3.amazonaws.com/test-doc.pdf";
  const mockVerificationToken = "test-verification-token";
  const mockVerificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  // Helper to create FormData
  const createFormData = (data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    password?: string;
    referralCode?: string;
    documents?: File[];
  }) => {
    const formData = new FormData();
    if (data.firstName) formData.append("firstName", data.firstName);
    if (data.lastName) formData.append("lastName", data.lastName);
    if (data.email) formData.append("email", data.email);
    if (data.phone) formData.append("phone", data.phone);
    if (data.password) formData.append("password", data.password);
    if (data.referralCode) formData.append("referralCode", data.referralCode);
    if (data.documents) {
      data.documents.forEach((doc) => formData.append("documents", doc));
    }
    return formData;
  };

  // Helper to create mock File
  const createMockFile = (
    name: string,
    type: string = "application/pdf",
    size: number = 1024
  ): File => {
    const blob = new Blob(["test content"], { type });
    return new File([blob], name, { type });
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mocks
    (passwordLib.validateAndHashPassword as jest.Mock).mockResolvedValue({
      hash: "hashed-password-123",
      strength: "strong",
    });

    (tokensLib.generateEmailVerificationToken as jest.Mock).mockReturnValue({
      token: mockVerificationToken,
      expiresAt: mockVerificationExpiry,
    });

    (storageLib.validateDocument as jest.Mock).mockReturnValue({
      valid: true,
    });

    (storageLib.uploadImage as jest.Mock).mockResolvedValue({
      url: mockDocumentUrl,
      publicId: "test-doc-id",
      size: 1024,
      format: "pdf",
    });

    // Mock transaction
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const tx = {
        user: {
          create: jest.fn().mockResolvedValue({
            id: mockUserId,
            email: "landlord@example.com",
            firstName: "John",
            lastName: "Doe",
            role: "LANDLORD",
            referralCode: "REF123",
            createdAt: new Date(),
          }),
        },
        document: {
          create: jest.fn().mockResolvedValue({
            id: "doc-id",
            fileUrl: mockDocumentUrl,
          }),
        },
        verificationRequest: {
          create: jest.fn().mockResolvedValue({
            id: "verification-id",
            status: "PENDING",
          }),
        },
        referral: {
          create: jest.fn().mockResolvedValue({
            id: "referral-id",
          }),
        },
      };
      return callback(tx);
    });
  });

  describe("Successful Registration", () => {
    it("should register a landlord with valid data and documents", async () => {
      // Arrange
      const mockDocument = createMockFile("ownership.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "landlord@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(201);
      expect(json.success).toBe(true);
      expect(json.message).toContain("Registration successful");
      expect(json.user).toEqual({
        id: mockUserId,
        email: "landlord@example.com",
        firstName: "John",
        lastName: "Doe",
        role: "LANDLORD",
      });

      // Verify document validation was called
      expect(storageLib.validateDocument).toHaveBeenCalledWith(mockDocument);

      // Verify document upload was called
      expect(storageLib.uploadImage).toHaveBeenCalled();

      // Verify transaction was called
      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it("should register landlord with multiple documents", async () => {
      // Arrange
      const documents = [
        createMockFile("doc1.pdf"),
        createMockFile("doc2.pdf"),
        createMockFile("doc3.jpg", "image/jpeg"),
      ];

      const formData = createFormData({
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@example.com",
        phone: "9123456789",
        password: "SecurePass456",
        documents,
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(201);
      expect(json.success).toBe(true);
      expect(storageLib.uploadImage).toHaveBeenCalledTimes(3);
    });

    it("should normalize phone number with country code", async () => {
      // Arrange
      const mockDocument = createMockFile("ownership.pdf");
      const formData = createFormData({
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phone: "+919876543210", // Phone with country code
        password: "SecurePass789",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await POST(request);

      // Assert
      expect(response.status).toBe(201);
      // Verify normalized phone was used in database call
      const transactionCallback = (prisma.$transaction as jest.Mock).mock.calls[0][0];
      const mockTx = {
        user: { create: jest.fn().mockResolvedValue({ id: "test" }) },
        document: { create: jest.fn().mockResolvedValue({ id: "test" }) },
        verificationRequest: { create: jest.fn().mockResolvedValue({ id: "test" }) },
      };
      await transactionCallback(mockTx);
      const createCall = mockTx.user.create.mock.calls[0][0];
      expect(createCall.data.phone).toBe("9876543210"); // Normalized
    });
  });

  describe("Validation Errors", () => {
    it("should return 400 if no documents provided", async () => {
      // Arrange
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [], // No documents
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.message).toContain("documents are required");
      expect(json.errors[0].field).toBe("documents");
    });

    it("should return 400 if too many documents (>5)", async () => {
      // Arrange
      const documents = Array.from({ length: 6 }, (_, i) =>
        createMockFile(`doc${i}.pdf`)
      );

      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents,
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.message).toContain("Too many documents");
      expect(json.errors[0].message).toContain("Maximum 5 documents");
    });

    it("should return 400 if document validation fails", async () => {
      // Arrange
      (storageLib.validateDocument as jest.Mock).mockReturnValue({
        valid: false,
        error: "File size exceeds maximum allowed size",
      });

      const mockDocument = createMockFile("large.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.message).toContain("validation failed");
      expect(json.errors[0].message).toContain("File size exceeds");
    });

    it("should return 400 if firstName is missing", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        // firstName missing
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "firstName",
          }),
        ])
      );
    });

    it("should return 400 if email format is invalid", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "invalid-email", // Invalid format
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "email",
          }),
        ])
      );
    });

    it("should return 400 if phone format is invalid", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "123", // Invalid phone
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "phone",
          }),
        ])
      );
    });

    it("should return 400 if password is too short", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "short", // Too short
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "password",
          }),
        ])
      );
    });
  });

  describe("Duplicate Detection", () => {
    it("should return 409 if email already exists", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "existing@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Mock existing email
      (prisma.user.findUnique as jest.Mock).mockImplementation(({ where }) => {
        if (where.email === "existing@example.com") {
          return Promise.resolve({ id: "existing-user-id" });
        }
        return Promise.resolve(null);
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(409);
      expect(json.success).toBe(false);
      expect(json.message).toContain("email already exists");
      expect(json.errors[0].field).toBe("email");
    });

    it("should return 409 if phone already exists", async () => {
      // Arrange
      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "new@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      // Mock existing phone
      (prisma.user.findUnique as jest.Mock).mockImplementation(({ where }) => {
        if (where.phone === "9876543210") {
          return Promise.resolve({ id: "existing-user-id" });
        }
        return Promise.resolve(null);
      });

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(409);
      expect(json.success).toBe(false);
      expect(json.message).toContain("phone number already exists");
      expect(json.errors[0].field).toBe("phone");
    });
  });

  describe("Document Upload", () => {
    it("should return 500 if document upload fails", async () => {
      // Arrange
      (storageLib.uploadImage as jest.Mock).mockRejectedValue(
        new Error("S3 upload failed")
      );

      const mockDocument = createMockFile("doc.pdf");
      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents: [mockDocument],
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await POST(request);
      const json = await response.json();

      // Assert
      expect(response.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.message).toContain("Failed to upload documents");
      expect(json.errors[0].field).toBe("documents");
    });
  });

  describe("Verification Request Creation", () => {
    it("should create verification request with uploaded document URLs", async () => {
      // Arrange
      const documents = [
        createMockFile("doc1.pdf"),
        createMockFile("doc2.pdf"),
      ];

      const formData = createFormData({
        firstName: "John",
        lastName: "Doe",
        email: "test@example.com",
        phone: "9876543210",
        password: "SecurePass123",
        documents,
      });

      const request = new NextRequest("http://localhost/api/auth/register/landlord", {
        method: "POST",
        body: formData,
      });

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await POST(request);

      // Assert
      expect(response.status).toBe(201);
      
      // Verify transaction was called
      expect(prisma.$transaction).toHaveBeenCalled();
      
      // Get the transaction callback and execute it with a mock transaction
      const transactionCallback = (prisma.$transaction as jest.Mock).mock.calls[0][0];
      const mockTx = {
        user: { create: jest.fn().mockResolvedValue({ id: mockUserId }) },
        document: { create: jest.fn().mockResolvedValue({ fileUrl: mockDocumentUrl }) },
        verificationRequest: { 
          create: jest.fn().mockResolvedValue({ id: "verification-id" }) 
        },
      };
      
      await transactionCallback(mockTx);
      
      // Verify verification request was created with document URLs
      expect(mockTx.verificationRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            requestType: "PROPERTY",
            status: "PENDING",
            documents: expect.any(Array),
          }),
        })
      );
    });
  });
});
