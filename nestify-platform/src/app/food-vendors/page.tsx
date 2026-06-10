"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Search, Star, Shield, Heart, ArrowLeft, Utensils, MapPin, 
  Users, IndianRupee, Clock, Coffee, Salad, Pizza
} from "lucide-react";

export default function FoodVendorsPage() {
  const vendors = [
    {
      id: 1,
      name: "Healthy Bites Tiffin Service",
      description: "Nutritious home-style meals for students and professionals",
      location: "Garh Road, Meerut",
      rating: 4.7,
      reviews: 156,
      subscribers: 89,
      verified: true,
      cuisines: ["North Indian", "South Indian", "Continental"],
      mealTypes: ["Breakfast", "Lunch", "Dinner"],
      plans: [
        { name: "Lunch Only", price: 2500 },
        { name: "Lunch + Dinner", price: 4000 },
        { name: "All Meals", price: 5500 }
      ],
      image: "🍽️",
      features: ["Hygiene Certified", "On-time Delivery", "Customizable"],
    },
    {
      id: 2,
      name: "Maa Ka Khana",
      description: "Homemade food with mother's love",
      location: "Near LLRM College",
      rating: 4.9,
      reviews: 203,
      subscribers: 145,
      verified: true,
      cuisines: ["North Indian", "Punjabi"],
      mealTypes: ["Lunch", "Dinner"],
      plans: [
        { name: "Lunch", price: 2800 },
        { name: "Dinner", price: 2800 },
        { name: "Lunch + Dinner", price: 4500 }
      ],
      image: "🍛",
      features: ["No Preservatives", "Fresh Daily", "Veg & Non-Veg"],
    },
    {
      id: 3,
      name: "Fitness Foods Co",
      description: "Protein-rich meals for fitness enthusiasts",
      location: "Shastri Nagar",
      rating: 4.6,
      reviews: 98,
      subscribers: 67,
      verified: true,
      cuisines: ["Continental", "Healthy", "Protein-Rich"],
      mealTypes: ["Breakfast", "Lunch", "Dinner", "Snacks"],
      plans: [
        { name: "2 Meals", price: 4200 },
        { name: "3 Meals", price: 6000 },
        { name: "3 Meals + Snacks", price: 7200 }
      ],
      image: "💪",
      features: ["Calorie Counted", "High Protein", "Nutritionist Approved"],
    },
    {
      id: 4,
      name: "Student Special Tiffin",
      description: "Affordable and tasty meals for students",
      location: "Near CCS University",
      rating: 4.4,
      reviews: 178,
      subscribers: 234,
      verified: true,
      cuisines: ["North Indian", "Chinese", "Fast Food"],
      mealTypes: ["Lunch", "Dinner"],
      plans: [
        { name: "Lunch Only", price: 2000 },
        { name: "Dinner Only", price: 2000 },
        { name: "Both Meals", price: 3500 }
      ],
      image: "🎓",
      features: ["Budget Friendly", "Variety", "Quick Delivery"],
    },
    {
      id: 5,
      name: "South Indian Express",
      description: "Authentic South Indian cuisine",
      location: "Civil Lines",
      rating: 4.8,
      reviews: 134,
      subscribers: 112,
      verified: true,
      cuisines: ["South Indian", "Kerala", "Tamil"],
      mealTypes: ["Breakfast", "Lunch", "Dinner"],
      plans: [
        { name: "Breakfast", price: 1800 },
        { name: "Lunch", price: 2600 },
        { name: "All 3 Meals", price: 5800 }
      ],
      image: "🥞",
      features: ["Authentic Taste", "Fresh Ingredients", "Daily Menu"],
    },
    {
      id: 6,
      name: "Premium Meal Box",
      description: "Gourmet meals for professionals",
      location: "Delhi Road",
      rating: 4.9,
      reviews: 87,
      subscribers: 54,
      verified: true,
      cuisines: ["Continental", "Italian", "Multi-Cuisine"],
      mealTypes: ["Lunch", "Dinner"],
      plans: [
        { name: "Executive Lunch", price: 3500 },
        { name: "Dinner Deluxe", price: 3500 },
        { name: "Full Day", price: 6000 }
      ],
      image: "🍱",
      features: ["Premium Quality", "Variety", "Eco-Friendly Packaging"],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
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
          
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700">
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">Food Vendors & Meal Plans</h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Subscribe to healthy, affordable meal plans from {vendors.length} verified vendors in Meerut
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-6 border-2">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                <Input placeholder="Search by vendor name, cuisine type..." className="pl-9" />
              </div>
              <Button className="bg-gradient-to-r from-orange-500 to-orange-600">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Filter Tags */}
        <div className="mb-6 flex flex-wrap gap-2">
          <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-950">
            <Coffee className="mr-1 h-3 w-3" />
            Breakfast Available
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-950">
            <Salad className="mr-1 h-3 w-3" />
            Healthy Options
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-950">
            <Pizza className="mr-1 h-3 w-3" />
            Fast Food
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-950">
            <Shield className="mr-1 h-3 w-3" />
            Verified Only
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-950">
            <IndianRupee className="mr-1 h-3 w-3" />
            Budget Friendly
          </Badge>
        </div>

        {/* Vendor Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <Card key={vendor.id} className="group overflow-hidden transition-all hover:shadow-xl">
              <div className="relative h-32 bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-950 dark:to-blue-950">
                <div className="flex h-full items-center justify-center text-6xl">{vendor.image}</div>
                {vendor.verified && (
                  <Badge className="absolute left-2 top-2 bg-green-500 text-white">
                    <Shield className="mr-1 h-3 w-3" />
                    Verified
                  </Badge>
                )}
                <Button size="icon" variant="ghost" className="absolute right-2 top-2 bg-white/80 hover:bg-white dark:bg-zinc-900/80 dark:hover:bg-zinc-900">
                  <Heart className="h-4 w-4" />
                </Button>
              </div>

              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{vendor.rating}</span>
                    <span className="text-zinc-500">({vendor.reviews})</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                    <Users className="h-3 w-3" />
                    <span>{vendor.subscribers} subscribers</span>
                  </div>
                </div>
                <CardTitle className="text-lg">{vendor.name}</CardTitle>
                <CardDescription className="mb-2">{vendor.description}</CardDescription>
                <div className="flex items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                  <MapPin className="h-3 w-3" />
                  {vendor.location}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Cuisines */}
                <div>
                  <Label className="mb-2 block text-xs font-semibold">Cuisines</Label>
                  <div className="flex flex-wrap gap-1">
                    {vendor.cuisines.map((cuisine) => (
                      <Badge key={cuisine} variant="secondary" className="text-xs">
                        {cuisine}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Meal Types */}
                <div>
                  <Label className="mb-2 block text-xs font-semibold">Available Meals</Label>
                  <div className="flex flex-wrap gap-1">
                    {vendor.mealTypes.map((meal) => (
                      <Badge key={meal} variant="outline" className="text-xs">
                        <Clock className="mr-1 h-2 w-2" />
                        {meal}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Features */}
                <div className="flex flex-wrap gap-2">
                  {vendor.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                      <span>✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Plans */}
                <div>
                  <Label className="mb-2 block text-xs font-semibold">Starting Plans</Label>
                  <div className="space-y-2">
                    {vendor.plans.slice(0, 2).map((plan) => (
                      <div key={plan.name} className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
                        <span className="text-sm">{plan.name}</span>
                        <span className="font-semibold text-orange-600">₹{plan.price.toLocaleString()}/mo</span>
                      </div>
                    ))}
                    {vendor.plans.length > 2 && (
                      <div className="text-center text-xs text-zinc-500">
                        +{vendor.plans.length - 2} more plans
                      </div>
                    )}
                  </div>
                </div>

                <Button className="w-full bg-gradient-to-r from-orange-500 to-orange-600">
                  <Utensils className="mr-2 h-4 w-4" />
                  View All Plans
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <Card className="mt-12 border-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <CardContent className="p-8 text-center">
            <h2 className="mb-2 text-2xl font-bold">Want to list your food service?</h2>
            <p className="mb-6 opacity-90">
              Join our platform and reach thousands of students and professionals
            </p>
            <Link href="/auth/register">
              <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-zinc-100">
                Register as Food Vendor
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
