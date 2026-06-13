/**
 * Landlord Registration API Endpoint
 * 
 * POST /api/auth/register/landlord
 * 
 * Handles landlord registration with:
 * - Email and phone validation
 * - Duplicate email/phone detection
 * - Password hashing
 * - Document upload for property ownership verification
 * - Automatic verification request creation
 * 
 * Requirements:
 * - 7.3 (Landlord registration with documents)
 * - 7.5 (Email and phone validation)
 * - 7.6 (Duplicate detection)
 * - 7.7 (Verification email token)
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { validateAndHashPassword } from "@/lib/password";
import {
  emailSchema,
  phoneSchema,
  normalizePhone,
} from "@/lib/validation";
import { generateEmailVerificationToken } from "@/lib/tokens";
import { uploadImage, validateDocument } from "@/lib/storage";
import { sendVerificationEmail } from "@/lib/email";
import { z } from "zod";

/**
 * Landlord registration schema
 * Validates all required fields for landlord registration
 */
const landlordRegistrationSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters"),
  email: emailSchema,
  phone: phoneSchema,
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters long"),
  referralCode: z.string().nullable().optional(),
});

/**
 * POST /api/auth/register/landlord
 * 
 * Register a new landlord account with property ownership documents
 * 
 * Content-Type: multipart/form-data
 * 
 * Form Fields:
 * - firstName: string (required)
 * - lastName: string (required)
 * - email: string (required)
 * - phone: string (required)
 * - password: string (required)
 * - referralCode: string (optional)
 * 
 * Files:
 * - documents[]: File[] (required) - Property ownership documents (min 1, max 5)
 * 
 * Success Response (201):
 * {
 *   success: true;
 *   message: "Registration successful. Your documents are under review.";
 *   user: {
 *     id: string;
 *     email: string;
 *     firstName: string;
 *     lastName: string;
 *     role: "LANDLORD";
 *   }
 * }
 * 
 * Error Responses:
 * - 400: Validation errors, missing documents, invalid file types
 * - 409: Duplicate email or phone number
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    // Parse multipart/form-data
    const formData = await request.formData();

    // Extract form fields
    const data = {
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      password: formData.get("password") as string,
      referralCode: formData.get("referralCode") as string | undefined,
    };

    // Debug: registration data (useful for tests)

    // Extract document files
    const documentFiles: File[] = [];
    const documents = formData.getAll("documents");
    
    for (const doc of documents) {
      if (doc instanceof File) {
        documentFiles.push(doc);
      }
    }

    // Validate that at least one document is provided
    if (documentFiles.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Property ownership documents are required",
          errors: [
            {
              field: "documents",
              message: "Please upload at least one property ownership document",
            },
          ],
        },
        { status: 400 }
      );
    }

    // Validate maximum number of documents
    if (documentFiles.length > 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many documents uploaded",
          errors: [
            {
              field: "documents",
              message: "Maximum 5 documents allowed",
            },
          ],
        },
        { status: 400 }
      );
    }

    // Validate each document file
    for (let i = 0; i < documentFiles.length; i++) {
      const validation = validateDocument(documentFiles[i]);
      if (!validation.valid) {
        return NextResponse.json(
          {
            success: false,
            message: `Document ${i + 1} validation failed`,
            errors: [
              {
                field: `documents[${i}]`,
                message: validation.error,
              },
            ],
          },
          { status: 400 }
        );
      }
    }

    

    // Validate form data
    const validationResult = landlordRegistrationSchema.safeParse(data);

    if (!validationResult.success) {
      // Extract validation errors from Zod v4 format
      const formatted = validationResult.error.format();
      const errors: { field: string; message: string }[] = [];

      // Parse formatted errors
      Object.keys(formatted).forEach((key) => {
        if (key !== "_errors") {
          const fieldErrors = (formatted as any)[key]?._errors;
          if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
            fieldErrors.forEach((msg: string) => {
              errors.push({ field: key, message: msg });
            });
          }
        }
      });

      // Handle root level errors
      if (formatted._errors && formatted._errors.length > 0) {
        formatted._errors.forEach((msg: string) => {
          errors.push({ field: "root", message: msg });
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors,
        },
        { status: 400 }
      );
    }

    const { firstName, lastName, email, phone, password, referralCode } =
      validationResult.data;

    // Normalize phone number
    const normalizedPhone = normalizePhone(phone);

    // Check for duplicate email
    const existingEmailUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    });

    if (existingEmailUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists",
          errors: [
            {
              field: "email",
              message: "This email is already registered",
            },
          ],
        },
        { status: 409 }
      );
    }

    // Check for duplicate phone
    const existingPhoneUser = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
      select: { id: true },
    });

    if (existingPhoneUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this phone number already exists",
          errors: [
            {
              field: "phone",
              message: "This phone number is already registered",
            },
          ],
        },
        { status: 409 }
      );
    }

    // Validate and hash password
    let passwordHash: string;
    try {
      const result = await validateAndHashPassword(password);
      passwordHash = result.hash;
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Password validation failed",
          errors: [
            {
              field: "password",
              message:
                error instanceof Error ? error.message : "Invalid password",
            },
          ],
        },
        { status: 400 }
      );
    }

    // Generate email verification token
    const {
      token: verificationToken,
      expiresAt: verificationTokenExpiry,
    } = generateEmailVerificationToken();

    // Handle referral code validation if provided
    let referredByUserId: string | undefined;
    if (referralCode) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode },
        select: { id: true },
      });

      if (referrer) {
        referredByUserId = referrer.id;
      }
      // Note: If referral code is invalid, we still proceed with registration
      // but don't link the referral. This provides better UX.
    }

    // Upload documents to storage
    const uploadedDocuments: string[] = [];
    
    try {
      for (let i = 0; i < documentFiles.length; i++) {
        const file = documentFiles[i];
        const result = await uploadImage(file, {
          folder: "ownership-documents",
          fileName: `landlord-${Date.now()}-${i}-${file.name}`,
          optimize: false, // Don't optimize documents
        });
        uploadedDocuments.push(result.url);
      }
    } catch (uploadError) {
      console.error("Document upload error:", uploadError);
      return NextResponse.json(
        {
          success: false,
          message: "Failed to upload documents. Please try again.",
          errors: [
            {
              field: "documents",
              message:
                uploadError instanceof Error
                  ? uploadError.message
                  : "Upload failed",
            },
          ],
        },
        { status: 500 }
      );
    }

    // Create user and related records in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user in database
      const user = await tx.user.create({
        data: {
          email: email.toLowerCase(),
          phone: normalizedPhone,
          passwordHash,
          role: "LANDLORD",
          firstName,
          lastName,
          emailVerified: false,
          phoneVerified: false,
          verificationToken,
          verificationTokenExpiry,
          referredBy: referredByUserId,
          active: true,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          referralCode: true,
          createdAt: true,
        },
      });

      // Create document records
      const documentPromises = uploadedDocuments.map((url, index) => {
        const file = documentFiles[index];
        return tx.document.create({
          data: {
            uploadedBy: user.id,
            relatedEntityType: "USER",
            relatedEntityId: user.id,
            documentType: "OWNERSHIP_DOC",
            fileName: file.name,
            fileUrl: url,
            fileSize: file.size,
            mimeType: file.type,
            encrypted: false,
            sharedWith: [], // Only admins will have access during verification
          },
        });
      });

      const createdDocuments = await Promise.all(documentPromises);

      // Create verification request
      const verificationRequest = await tx.verificationRequest.create({
        data: {
          requestType: "PROPERTY",
          submittedBy: user.id,
          status: "PENDING",
          documents: createdDocuments.map((doc) => doc.fileUrl),
        },
      });

      // If referral was successful, create referral record
      if (referredByUserId) {
        await tx.referral.create({
          data: {
            referrerId: referredByUserId,
            referredUserId: user.id,
            status: "PENDING",
            rewardAmount: 100, // Default reward amount - should be configurable
          },
        });
      }

      return { user, verificationRequest };
    });

    // Log security event for successful registration
    try {
      await prisma.securityEvent.create({
        data: {
          userId: result.user.id,
          eventType: 'REGISTRATION',
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
          metadata: {
            role: 'LANDLORD',
            documentsUploaded: uploadedDocuments.length,
          },
        },
      });
    } catch (securityLogError) {
      console.error('Failed to log security event:', securityLogError);
      // Don't fail registration if security logging fails
    }

    // Send verification email (non-blocking - don't fail registration if email fails)
    try {
      await sendVerificationEmail(
        result.user.email,
        `${result.user.firstName} ${result.user.lastName}`,
        verificationToken,
        'LANDLORD'
      );
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Continue with registration success even if email fails
      // User can request a new verification email later
    }

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message:
          "Registration successful. Your documents are under review. Please check your email to verify your account.",
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Landlord registration error:", error);

    // Handle Prisma unique constraint violations
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        const target = (error.meta?.target as string[]) || [];
        const field = target[0] || "field";

        return NextResponse.json(
          {
            success: false,
            message: `An account with this ${field} already exists`,
            errors: [
              {
                field,
                message: `This ${field} is already registered`,
              },
            ],
          },
          { status: 409 }
        );
      }
    }

    // Generic error response
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred during registration. Please try again.",
      },
      { status: 500 }
    );
  }
}
