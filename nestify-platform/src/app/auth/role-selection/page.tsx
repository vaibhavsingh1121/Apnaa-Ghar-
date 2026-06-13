"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, Building2, Utensils, Shield, Crown, ArrowLeft } from "lucide-react";

export default function RoleSelectionPage() {
  const router = useRouter();

  const roles = [
    {
      value: "TENANT",
      icon: Home,
      title: "Tenant",
      description: "Find your perfect home and food subscriptions",
      color: "from-blue-500 to-blue-600",
      badge: "Popular",
      loginRoute: "/auth/login/tenant",
      registerRoute: "/auth/register?role=tenant",
    },
    {
      value: "LANDLORD",
      icon: Building2,
      title: "Landlord",
      description: "List and manage your rental properties",
      color: "from-green-500 to-green-600",
      badge: "Popular",
      loginRoute: "/auth/login/landlord",
      registerRoute: "/auth/register?role=landlord",
    },
    {
      value: "FOOD_VENDOR",
      icon: Utensils,
      title: "Food Vendor",
      description: "Offer meal plans and food subscriptions",
      color: "from-orange-500 to-orange-600",
      loginRoute: "/auth/login/food-vendor",
      registerRoute: "/auth/register?role=food-vendor",
    },
    {
      value: "ADMIN",
      icon: Shield,
      title: "Admin",
      description: "Manage platform content and verify listings",
      color: "from-purple-500 to-purple-600",
      loginRoute: "/auth/login/admin",
      registerRoute: "/auth/register?role=admin",
    },
    {
      value: "SUPER_ADMIN",
      icon: Crown,
      title: "Super Admin",
      description: "Full platform administration and analytics",
      color: "from-red-500 to-red-600",
      loginRoute: "/auth/login/super-admin",
      registerRoute: "/auth/register?role=super-admin",
    },
  ];

  const handleRoleSelect = (loginRoute: string) => {
    router.push(loginRoute);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 text-xl font-bold text-white">
                अ
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-none text-zinc-900 dark:text-zinc-50">
                  Apnaa Ghar
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">अपना घर</span>
              </div>
            </div>
          </Link>
          <Link href="/auth/login">
            <Button variant="outline" size="sm">
              Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-5xl">
          {/* Page Header */}
          <div className="mb-12 text-center">
            <h1 className="mb-3 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
              Choose Your Role
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Select how you want to use Apnaa Ghar to get started
            </p>
          </div>

          {/* Role Cards Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {roles.map((role) => {
              const Icon = role.icon;
              const isPopular = role.badge === "Popular";
              
              return (
                <Card
                  key={role.value}
                  className={`group relative cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                    isPopular 
                      ? "border-2 border-orange-300 dark:border-orange-700 md:col-span-2 lg:col-span-2" 
                      : ""
                  }`}
                  onClick={() => handleRoleSelect(role.registerRoute)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleRoleSelect(role.registerRoute);
                    }
                  }}
                  aria-label={`Select ${role.title} Role`}
                >
                  <CardContent className={`flex flex-col items-center text-center ${
                    isPopular ? "p-8" : "p-6"
                  }`}>
                    {/* Popular Badge */}
                    {role.badge && (
                      <Badge className="mb-4 bg-orange-100 px-3 py-1 text-orange-700 dark:bg-orange-950 dark:text-orange-400">
                        ⭐ {role.badge}
                      </Badge>
                    )}

                    {/* Role Icon */}
                    <div
                      className={`mb-5 flex items-center justify-center rounded-full bg-gradient-to-br ${role.color} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 ${
                        isPopular ? "h-24 w-24" : "h-20 w-20"
                      }`}
                    >
                      <Icon className={isPopular ? "h-12 w-12" : "h-10 w-10"} aria-hidden="true" />
                    </div>

                    {/* Role Title */}
                    <h3 className={`mb-3 font-semibold text-zinc-900 dark:text-zinc-50 ${
                      isPopular ? "text-2xl" : "text-xl"
                    }`}>
                      {role.title}
                    </h3>

                    {/* Role Description */}
                    <p className={`mb-4 leading-relaxed text-zinc-600 dark:text-zinc-400 ${
                      isPopular ? "text-base" : "text-sm"
                    }`}>
                      {role.description}
                    </p>

                    {/* Select Button */}
                    <Button
                      className={`mt-2 w-full bg-gradient-to-r ${role.color} text-white transition-all hover:shadow-lg ${
                        isPopular ? "py-6 text-base" : ""
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRoleSelect(role.registerRoute);
                      }}
                    >
                      Select {role.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Footer Text */}
          <div className="mt-12 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Already have an account? {" "}
              <Link href="/auth/login" className="font-semibold text-orange-600 hover:underline dark:text-orange-400">
                login here
              </Link>
            </p>
          </div>

          {/* Info Section */}
          <div className="mt-12 rounded-lg border border-zinc-200 bg-white/50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-4 text-center text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Why Choose Apnaa Ghar?
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <div className="mb-2 text-2xl">🏠</div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Verified Properties
                </p>
              </div>
              <div className="text-center">
                <div className="mb-2 text-2xl">🍱</div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Quality Food Options
                </p>
              </div>
              <div className="text-center">
                <div className="mb-2 text-2xl">💬</div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Direct Communication
                </p>
              </div>
              <div className="text-center">
                <div className="mb-2 text-2xl">✅</div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Trusted Platform
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
