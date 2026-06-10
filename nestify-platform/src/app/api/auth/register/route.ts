/**
 * Tenant Registration API Endpoint
 * 
 * POST /api/auth/register
 * 
 * Handles tenant registration with:
 * - Email and phone validation
 * - Duplicate email/phone detection
 * - Password hashing
 * - Email verification token generation
 * 
 * Requirements:
 * - 7.1-7.2 (Tenant registration)
 * - 7.5 (Email and phone validation)
 * - 7.6 (Duplicate detection)
 * - 7.7 (Verification email token)
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { validateAndHashPassword } from "@/lib/password";
import {
  tenantRegistrationSchema,
  normalizePhone,
} from "@/lib/validation";
import { generateEmailVerificationToken } from "@/lib/tokens";

/**
 * POST /api/auth/register
 * 
 * Register a new tenant account
 * 
 * Request Body:
 * {
 *   firstName: string;
 *   lastName: string;
 *   email: string;
 *   phone: string;
 *   password: string;
 *   referralCode?: string; // Optional referral code
 * }
 * 
 * Success Response (201):
 * {
 *   success: true;
 *   message: "Registration successful. Please check your email to verify your account.";
 *   user: {
 *     id: string;
 *     email: string;
 *     firstName: string;
 *     lastName: string;
 *     role: "TENANT";
 *   }
 * }
 * 
 * Error Responses:
 * - 400: Validation errors (invalid email, phone, password strength)
 * - 409: Duplicate email or phone number
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate request data
    const validationResult = tenantRegistrationSchema.safeParse(body);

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
          message: error instanceof Error ? error.message : "Password validation failed",
          errors: [
            {
              field: "password",
              message: error instanceof Error ? error.message : "Invalid password",
            },
          ],
        },
        { status: 400 }
      );
    }

    // Generate email verification token
    const { token: emailVerificationToken, expiresAt: emailVerificationExpiry } =
      generateEmailVerificationToken();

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

    // Create user in database
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        phone: normalizedPhone,
        passwordHash,
        role: "TENANT",
        firstName,
        lastName,
        emailVerified: false,
        phoneVerified: false,
        emailVerificationToken,
        emailVerificationExpiry,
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

    // TODO: Task 11.1 - Send verification email using email service
    // For now, we'll just generate the token and store it
    // The email will be sent in the next task when email service is set up

    // If referral was successful, create referral record
    if (referredByUserId) {
      await prisma.referral.create({
        data: {
          referrerId: referredByUserId,
          referredUserId: user.id,
          status: "PENDING",
          rewardAmount: 100, // Default reward amount - should be configurable
        },
      });
    }

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message:
          "Registration successful. Please check your email to verify your account.",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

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
