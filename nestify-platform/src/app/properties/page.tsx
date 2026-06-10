"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, Home, MapPin, IndianRupee, Star, Shield, Heart, 
  SlidersHorizontal, X, Grid3x3, List, ArrowLeft 
} from "lucide-react";

export default function PropertiesPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(true);

  const properties = [
    {
      id: 1,
      title: "Modern PG near LLRM College",
      location: "Garh Road, Meerut",
      price: 6000,
      rating: 4.5,
      reviews: 23,
      type: "PG",
      verified: true,
      amenities: ["WiFi", "Food", "AC", "Laundry"],
      image: "🏢",
      gender: "Boys",
      furnished: true,
    },
    {
      id: 2,
      title: "Spacious 2BHK Apartment",
      location: "Near CCS University",
      price: 12000,
      rating: 4.7,
      reviews: 18,
      type: "Apartment",
      verified: true,
      amenities: ["Parking", "Gym", "24/7 Water", "Security"],
      image: "🏠",
      gender: "Family",
      furnished: true,
    },
    {
      id: 3,
      title: "Girls Hostel with Food",
      location: "Civil Lines, Meerut",
      price: 8500,
      rating: 4.8,
      reviews: 31,
      type: "Hostel",
      verified: true,
      amenities: ["Food", "Security", "WiFi", "Study Room"],
      image: "🏘️",
      gender: "Girls",
      furnished: true,
    },
    {
      id: 4,
      title: "Budget PG for Students",
      location: "Near Medical College",
      price: 4500,
      rating: 4.2,
      reviews: 15,
      type: "PG",
      verified: false,
      amenities: ["WiFi", "Meals", "Cleaning"],
      image: "🏢",
      gender: "Boys",
      furnished: true,
    },
    {
      id: 5,
      title: "Luxury 3BHK Flat",
      location: "Shastri Nagar",
      price: 18000,
      rating: 4.9,
      reviews: 12,
      type: "Apartment",
      verified: true,
      amenities: ["AC", "Parking", "Gym", "Swimming Pool", "Security"],
      image: "🏢",
      gender: "Family",
      furnished: true,
    },
    {
      id: 6,
      title: "Co-living Space",
      location: "Delhi Road",
      price: 7500,
      rating: 4.6,
      reviews: 27,
      type: "PG",
      verified: true,
      amenities: ["WiFi", "Workspace", "Gym", "Cafeteria"],
      image: "🏘️",
      gender: "Mixed",
      furnished: true,
    },
  ];

  const amenitiesList = [
    "WiFi", "AC", "Food", "Parking", "Gym", "Security", 
    "Laundry", "Power Backup", "Water 24/7"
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
          <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">Find Properties</h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Discover {properties.length} verified properties in Meerut
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-6 border-2">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                <Input placeholder="Search by location, property name..." className="pl-9" />
              </div>
              <Button className="bg-gradient-to-r from-orange-500 to-orange-600">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <aside className="w-full md:w-80 space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg">Filters</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)} className="md:hidden">
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Property Type */}
                  <div>
                    <Label className="mb-3 block font-semibold">Property Type</Label>
                    <div className="space-y-2">
                      {["PG", "Apartment", "Hostel", "Room"].map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox id={type} />
                          <label htmlFor={type} className="text-sm cursor-pointer">
                            {type}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Budget Range */}
                  <div>
                    <Label className="mb-3 block font-semibold">Budget Range</Label>
                    <div className="space-y-3">
                      <Input type="number" placeholder="Min Price" />
                      <Input type="number" placeholder="Max Price" />
                    </div>
                  </div>

                  {/* Gender Preference */}
                  <div>
                    <Label className="mb-3 block font-semibold">Gender Preference</Label>
                    <div className="space-y-2">
                      {["Boys", "Girls", "Mixed", "Family"].map((gender) => (
                        <div key={gender} className="flex items-center space-x-2">
                          <Checkbox id={gender} />
                          <label htmlFor={gender} className="text-sm cursor-pointer">
                            {gender}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <Label className="mb-3 block font-semibold">Amenities</Label>
                    <div className="space-y-2">
                      {amenitiesList.map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox id={amenity} />
                          <label htmlFor={amenity} className="text-sm cursor-pointer">
                            {amenity}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verified Only */}
                  <div className="flex items-center space-x-2 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-900 dark:bg-green-950">
                    <Checkbox id="verified" defaultChecked />
                    <label htmlFor="verified" className="text-sm font-medium cursor-pointer">
                      Verified properties only
                    </label>
                  </div>

                  <Button variant="outline" className="w-full">
                    Reset Filters
                  </Button>
                </CardContent>
              </Card>
            </aside>
          )}

          {/* Property Listings */}
          <main className="flex-1">
            {/* Controls */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden"
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                </Button>
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  Showing {properties.length} properties
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Select defaultValue="relevant">
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevant">Most Relevant</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="newest">Newest First</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Property Cards */}
            <div className={viewMode === "grid" ? "grid grid-cols-1 lg:grid-cols-2 gap-6" : "space-y-4"}>
              {properties.map((property) => (
                <Card key={property.id} className="group overflow-hidden transition-all hover:shadow-xl">
                  <div className="flex flex-col md:flex-row">
                    <div className="relative h-48 md:h-auto md:w-48 bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-950 dark:to-blue-950">
                      <div className="flex h-full items-center justify-center text-6xl">{property.image}</div>
                      {property.verified && (
                        <Badge className="absolute left-2 top-2 bg-green-500 text-white">
                          <Shield className="mr-1 h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                      <Button size="icon" variant="ghost" className="absolute right-2 top-2 bg-white/80 hover:bg-white dark:bg-zinc-900/80 dark:hover:bg-zinc-900">
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex-1">
                      <CardHeader>
                        <div className="mb-2 flex items-center justify-between">
                          <Badge variant="secondary">{property.type}</Badge>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">{property.rating}</span>
                            <span className="text-zinc-500">({property.reviews})</span>
                          </div>
                        </div>
                        <CardTitle className="text-lg">{property.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {property.location}
                        </CardDescription>
                      </CardHeader>

                      <CardContent>
                        <div className="mb-3 flex flex-wrap gap-2">
                          <Badge variant="outline" className="text-xs">
                            {property.gender}
                          </Badge>
                          {property.amenities.slice(0, 3).map((amenity) => (
                            <Badge key={amenity} variant="outline" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                          {property.amenities.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{property.amenities.length - 3} more
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-2xl font-bold text-orange-600">
                              ₹{property.price.toLocaleString()}
                              <span className="text-sm font-normal text-zinc-500">/month</span>
                            </div>
                          </div>
                          <Button size="sm" className="bg-gradient-to-r from-orange-500 to-orange-600">
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button variant="outline" disabled>Previous</Button>
              <Button variant="default" className="bg-orange-600">1</Button>
              <Button variant="outline">2</Button>
              <Button variant="outline">3</Button>
              <Button variant="outline">Next</Button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
