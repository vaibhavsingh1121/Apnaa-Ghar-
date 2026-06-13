"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

interface LoginResponse {
  success?: boolean;
  message?: string;
}

export default function RoleLoginPage({ params }: { params: { role: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const role = params.role?.toUpperCase() || "TENANT";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role, rememberMe }),
      });

      const data: LoginResponse = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // Redirect to dashboard or provided redirect
      const redirect = searchParams.get("redirect") || `/dashboard/${role.toLowerCase()}`;
      router.push(redirect);
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded shadow">
        <h2 className="text-2xl font-semibold mb-4">Login as {role}</h2>
        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className="block mb-2 text-sm">Email</label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" />

          <label className="block mt-4 mb-2 text-sm">Password</label>
          <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />

          <div className="flex items-center justify-between mt-4">
            <label className="flex items-center gap-2">
              <Checkbox checked={rememberMe} onCheckedChange={(v) => setRememberMe(Boolean(v))} />
              <span className="text-sm">Remember me</span>
            </label>
            <a href="/auth/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot?</a>
          </div>

          <Button type="submit" className="w-full mt-6" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Home, Building2, Utensils, Shield, Crown, Mail, Lock, ArrowLeft, AlertCircle } from "lucide-react";
import { UserRole } from "@prisma/client";

// Role configuration with specific branding
const roleConfig = {
  tenant: {
    icon: Home,
    title: "Tenant Login",
    subtitle: "Welcome back to your home search",
    color: "from-blue-500 to-blue-600",
    benefits: [
      "Access your saved properties and favorites",
      "Manage your bookings and subscriptions",
      "Chat directly with landlords and vendors",
      "Track maintenance requests",
    ],
    testimonial: {
      quote: "Finding my perfect PG near CCS University was so easy with Apnaa Ghar. The verified listings gave me confidence!",
      author: "Priya Sharma",
      role: "Student at CCS University",
      rating: 5,
    },
    showSocialLogin: true,
    roleValue: "TENANT" as UserRole,
  },
  landlord: {
    icon: Building2,
    title: "Landlord Login",
    subtitle: "Manage your properties with ease",
    color: "from-green-500 to-green-600",
    benefits: [
      "List and manage multiple properties",
      "Track bookings and tenant inquiries",
      "Monitor financial reports and revenue",
      "Handle maintenance requests efficiently",
    ],
    testimonial: {
      quote: "Managing my 5 rental properties has never been easier. The platform handles everything from bookings to payments seamlessly.",
      author: "Rajesh Kumar",
      role: "Property Owner in Meerut",
      rating: 5,
    },
    showSocialLogin: false,
    roleValue: "LANDLORD" as UserRole,
  },
  "food-vendor": {
    icon: Utensils,
    title: "Food Vendor Login",
    subtitle: "Grow your food business",
    color: "from-orange-500 to-orange-600",
    benefits: [
      "Create and manage meal plans",
      "Track daily orders and deliveries",
      "Build subscriber base",
      "Monitor revenue and analytics",
    ],
    testimonial: {
      quote: "Subscription model helped me plan better and reduce waste. My business grew by 40% in 3 months!",
      author: "Amit Singh",
      role: "Food Vendor near LLRM College",
      rating: 5,
    },
    showSocialLogin: false,
    roleValue: "FOOD_VENDOR" as UserRole,
  },
  admin: {
    icon: Shield,
    title: "Admin Login",
    subtitle: "Platform moderation access",
    color: "from-purple-500 to-purple-600",
    benefits: [
      "Verify properties and vendors",
      "Handle user complaints",
      "Manage platform content",
      "Access analytics dashboard",
    ],
    testimonial: {
      quote: "The verification workflow is streamlined and efficient. I can process requests quickly while maintaining quality.",
      author: "Admin Team",
      role: "Platform Moderator",
      rating: 5,
    },
    showSocialLogin: false,
    roleValue: "ADMIN" as UserRole,
  },
  "super-admin": {
    icon: Crown,
    title: "Super Admin Login",
    subtitle: "Full platform administration",
    color: "from-red-500 to-red-600",
    benefits: [
      "Complete system access",
      "Manage admin accounts",
      "View comprehensive analytics",
      "Access audit logs and security",
    ],
    testimonial: {
      quote: "Comprehensive control and visibility into every aspect of the platform operations.",
      author: "Platform Administration",
      role: "Super Admin",
      rating: 5,
    },
    showSocialLogin: false,
    roleValue: "SUPER_ADMIN" as UserRole,
  },
};

export default function RoleSpecificLoginPage() {
  const params = useParams();
  const router = useRouter();
  const role = params?.role as string;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Get role configuration
  const config = roleConfig[role as keyof typeof roleConfig];

  // Redirect if invalid role
  if (!config) {
    router.push("/auth/role-selection");
    return null;
  }

  const Icon = config.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        role: config.roleValue,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else if (result?.ok) {
        // Redirect to role-specific dashboard
        const dashboardRoutes = {
          TENANT: "/tenant/dashboard",
          LANDLORD: "/landlord/dashboard",
          FOOD_VENDOR: "/food-vendor/dashboard",
          ADMIN: "/admin/dashboard",
          SUPER_ADMIN: "/super-admin/dashboard",
        };
        router.push(dashboardRoutes[config.roleValue]);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    await signIn(provider, { callbackUrl: "/tenant/dashboard" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link href="/auth/role-selection" className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 text-xl font-bold text-white">
                अ
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-none text-zinc-900 dark:text-zinc-50">Apnaa Ghar</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">अपना घर</span>
              </div>
            </div>
          </Link>
        </div>
      </header>

      {/* Main Content - Split Screen Layout */}
      <div className="container mx-auto px-4 py-8 lg:py-0">
        <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row lg:items-center lg:gap-8">
          {/* Left Side - Branding and Benefits (Hidden on Mobile) */}
          <div className="hidden lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:py-12">
            <div className="max-w-lg">
              {/* Role Icon */}
              <div className={`mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${config.color} text-white shadow-lg`}>
                <Icon className="h-10 w-10" />
              </div>

              {/* Title */}
              <h1 className="mb-3 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
                {config.title}
              </h1>
              <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
                {config.subtitle}
              </p>

              {/* Benefits */}
              <div className="mb-10 space-y-3">
                {config.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${config.color}`}>
                      <svg className="h-3 w-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-300">{benefit}</p>
                  </div>
                ))}
              </div>

              {/* Testimonial */}
              <Card className="border-2 bg-white/50 dark:bg-zinc-900/50">
                <CardContent className="p-6">
                  <div className="mb-3 flex gap-1">
                    {[...Array(config.testimonial.rating)].map((_, i) => (
                      <svg key={i} className="h-5 w-5 fill-current text-yellow-400" viewBox="0 0 20 20">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                    ))}
                  </div>
                  <p className="mb-4 italic text-zinc-700 dark:text-zinc-300">
                    "{config.testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                      {config.testimonial.author}
                    </p>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {config.testimonial.role}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="flex w-full items-center justify-center py-8 lg:w-1/2 lg:py-12">
            <Card className="w-full max-w-md border-2 shadow-xl">
              <CardContent className="p-8">
                {/* Mobile Title (Shown only on mobile) */}
                <div className="mb-6 text-center lg:hidden">
                  <div className={`mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${config.color} text-white`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    {config.title}
                  </h2>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    {config.subtitle}
                  </p>
                </div>

                {/* Desktop Title */}
                <div className="mb-6 hidden text-center lg:block">
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    Welcome Back!
                  </h2>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Login to access your {role} dashboard
                  </p>
                </div>

                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-9"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-9"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="remember"
                        checked={rememberMe}
                        onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                        disabled={isLoading}
                      />
                      <Label htmlFor="remember" className="cursor-pointer text-sm font-normal">
                        Remember me
                      </Label>
                    </div>
                    <Link href="/auth/forgot-password" className="text-sm text-orange-600 hover:underline dark:text-orange-400">
                      Forgot password?
                    </Link>
                  </div>

                  <Button
                    type="submit"
                    className={`w-full bg-gradient-to-r ${config.color} text-white hover:opacity-90`}
                    disabled={isLoading}
                  >
                    {isLoading ? "Logging in..." : "Login"}
                  </Button>

                  {/* Social Login (Only for Tenants) */}
                  {config.showSocialLogin && (
                    <>
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t border-zinc-200 dark:border-zinc-800" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-white px-2 text-zinc-500 dark:bg-zinc-900">Or continue with</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleSocialLogin("google")}
                          disabled={isLoading}
                        >
                          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                            <path
                              fill="currentColor"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="currentColor"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                          Google
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleSocialLogin("facebook")}
                          disabled={isLoading}
                        >
                          <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                          </svg>
                          Facebook
                        </Button>
                      </div>
                    </>
                  )}

                  {/* Register Link */}
                  <div className="text-center text-sm text-zinc-600 dark:text-zinc-400">
                    Don't have an account?{" "}
                    <Link href={`/auth/register?role=${role}`} className="font-semibold text-orange-600 hover:underline dark:text-orange-400">
                      Sign up
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
