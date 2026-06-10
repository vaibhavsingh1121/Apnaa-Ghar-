/**
 * NextAuth.js v5 Configuration
 * 
 * This file configures authentication for the Nestify platform with:
 * - JWT-based session strategy
 * - Credential provider for email/password authentication
 * - Role-based authorization callbacks
 * - 5 user roles: TENANT, LANDLORD, FOOD_VENDOR, ADMIN, SUPER_ADMIN
 * 
 * Requirements: 6.1-6.7 (Role-based authentication)
 */

import NextAuth, { DefaultSession, User as NextAuthUser } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { comparePassword } from "@/lib/password";
import prisma from "@/lib/prisma";
import { UserRole } from "@prisma/client";

/**
 * Extend NextAuth types to include our custom user properties
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      emailVerified: boolean; // Override default Date | null type
      role: UserRole;
      firstName: string;
      lastName: string;
      avatar?: string | null;
      active: boolean;
    } & Omit<DefaultSession["user"], "emailVerified">;
  }

  interface User {
    id: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    avatar?: string | null;
    emailVerified: boolean;
    active: boolean;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    avatar?: string | null;
    emailVerified: boolean;
    active: boolean;
  }
}

/**
 * NextAuth configuration
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  // Use JWT strategy for stateless authentication
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Authentication providers
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials): Promise<NextAuthUser | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        // Find user by email
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            role: true,
            firstName: true,
            lastName: true,
            avatar: true,
            emailVerified: true,
            active: true,
          },
        });

        // Check if user exists
        if (!user) {
          throw new Error("Invalid email or password");
        }

        // Check if user is active
        if (!user.active) {
          throw new Error("Account is inactive. Please contact support.");
        }

        // Verify role matches if role is provided
        if (credentials.role && user.role !== credentials.role) {
          throw new Error(`This account is not registered as ${credentials.role}`);
        }

        // Verify password
        const isPasswordValid = await comparePassword(
          credentials.password as string,
          user.passwordHash
        );

        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        // Update last login timestamp
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        // Return user object (without passwordHash)
        return {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
          emailVerified: user.emailVerified,
          active: user.active,
        };
      },
    }),
  ],

  // Callbacks
  callbacks: {
    /**
     * JWT callback - called whenever a JWT is created or updated
     * Add custom user properties to the token
     */
    async jwt({ token, user, trigger, session }) {
      // Initial sign in - add user data to token
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.avatar = user.avatar;
        token.emailVerified = Boolean(user.emailVerified);
        token.active = user.active;
      }

      // Handle session updates (e.g., profile updates)
      if (trigger === "update" && session) {
        token.firstName = session.firstName ?? token.firstName;
        token.lastName = session.lastName ?? token.lastName;
        token.avatar = session.avatar ?? token.avatar;
        token.emailVerified = session.emailVerified ?? token.emailVerified;
      }

      return token;
    },

    /**
     * Session callback - called whenever a session is checked
     * Add custom properties from token to session
     */
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.avatar = token.avatar;
        // @ts-expect-error - We're overriding NextAuth's default emailVerified type (Date | null) with boolean
        session.user.emailVerified = Boolean(token.emailVerified);
        session.user.active = token.active;
      }

      return session;
    },

    /**
     * Authorized callback - controls whether user can access protected routes
     * Used by middleware
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAuthPage = nextUrl.pathname.startsWith("/auth");

      // Allow access to auth pages only if not logged in
      if (isAuthPage) {
        return !isLoggedIn;
      }

      // Require authentication for all other protected routes
      return isLoggedIn;
    },
  },

  // Custom pages
  pages: {
    signIn: "/auth/role-selection",
    error: "/auth/error",
  },

  // Security options
  secret: process.env.NEXTAUTH_SECRET,

  // Enable debug in development
  debug: process.env.NODE_ENV === "development",
});
