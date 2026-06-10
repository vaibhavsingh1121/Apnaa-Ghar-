"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Home, Mail, Lock, User, Phone, ArrowLeft, Building2, Utensils, Shield, Crown } from "lucide-react";

export default function RegisterPage() {
  const [step, setStep] = useState<"role" | "details">("role");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const roles = [
    {
      value: "TENANT",
      icon: Home,
      title: "Tenant",
      description: "Find properties and food subscriptions",
      color: "from-blue-500 to-blue-600",
      badge: "Popular",
    },
    {
      value: "LANDLORD",
      icon: Building2,
      title: "Landlord",
      description: "List and manage your properties",
      color: "from-green-500 to-green-600",
      badge: "Popular",
    },
    {
      value: "FOOD_VENDOR",
      icon: Utensils,
      title: "Food Vendor",
      description: "Offer meal plans and subscriptions",
      color: "from-orange-500 to-orange-600",
    },
    {
      value: "ADMIN",
      icon: Shield,
      title: "Admin",
      description: "Manage platform and verify users",
      color: "from-purple-500 to-purple-600",
    },
    {
      value: "SUPER_ADMIN",
      icon: Crown,
      title: "Super Admin",
      description: "Full platform control",
      color: "from-red-500 to-red-600",
    },
  ];

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setStep("details");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Registration:", { role: selectedRole, ...formData });
    // Registration logic will be implemented
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link href="/" className="flex items-center gap-2">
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

      <div className="container mx-auto px-4 py-12">
        {step === "role" && (
          <div className="mx-auto max-w-4xl">
            <div className="mb-8 text-center">
              <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">Choose Your Role</h1>
              <p className="text-zinc-600 dark:text-zinc-400">Select how you want to use Apnaa Ghar</p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {roles.map((role) => {
                const Icon = role.icon;
                return (
                  <Card
                    key={role.value}
                    className="cursor-pointer transition-all hover:scale-105 hover:shadow-xl"
                    onClick={() => handleRoleSelect(role.value)}
                  >
                    <CardContent className="pt-6">
                      {role.badge && (
                        <Badge className="mb-3 bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400">
                          {role.badge}
                        </Badge>
                      )}
                      <div className="mb-4 flex justify-center">
                        <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${role.color} text-white`}>
                          <Icon className="h-8 w-8" />
                        </div>
                      </div>
                      <h3 className="mb-2 text-center text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                        {role.title}
                      </h3>
                      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
                        {role.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Already have an account?{" "}
                <Link href="/auth/login" className="font-semibold text-orange-600 hover:underline dark:text-orange-400">
                  Login
                </Link>
              </p>
            </div>
          </div>
        )}

        {step === "details" && (
          <div className="mx-auto max-w-md">
            <Button
              variant="ghost"
              className="mb-4"
              onClick={() => setStep("role")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to role selection
            </Button>

            <Card className="border-2 shadow-xl">
              <CardHeader className="text-center">
                <div className="mb-4 flex justify-center">
                  {(() => {
                    const role = roles.find(r => r.value === selectedRole);
                    if (!role) return null;
                    const Icon = role.icon;
                    return (
                      <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${role.color} text-white`}>
                        <Icon className="h-8 w-8" />
                      </div>
                    );
                  })()}
                </div>
                <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
                <CardDescription>
                  Registering as {roles.find(r => r.value === selectedRole)?.title}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="pl-9"
                        required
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
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Re-enter your password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  >
                    Create Account
                  </Button>

                  <div className="text-center text-xs text-zinc-600 dark:text-zinc-400">
                    By signing up, you agree to our{" "}
                    <Link href="/terms" className="text-orange-600 hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-orange-600 hover:underline">
                      Privacy Policy
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
