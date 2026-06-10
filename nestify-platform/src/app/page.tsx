import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Home, MapPin, IndianRupee, Users, Shield, Star, Clock, Utensils, Building2, Heart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 text-xl font-bold text-white">
              अ
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none text-zinc-900 dark:text-zinc-50">Apnaa Ghar</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">अपना घर</span>
            </div>
          </div>
          
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/properties" className="text-sm font-medium text-zinc-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400">
              Properties
            </Link>
            <Link href="/food-vendors" className="text-sm font-medium text-zinc-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400">
              Food Plans
            </Link>
            <Link href="/about" className="text-sm font-medium text-zinc-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400">
              About
            </Link>
            <Link href="/contact" className="text-sm font-medium text-zinc-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400">
              Contact
            </Link>
          </nav>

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

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="flex flex-col items-center text-center">
          <Badge className="mb-4 bg-orange-100 text-orange-700 hover:bg-orange-100 dark:bg-orange-950 dark:text-orange-400">
            <MapPin className="mr-1 h-3 w-3" />
            Serving Meerut, UP
          </Badge>
          
          <h1 className="mb-6 max-w-4xl text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl dark:text-zinc-50">
            Find Your Perfect <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">Home</span> & <span className="bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">Food</span> in Meerut
          </h1>
          
          <p className="mb-8 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Connect with verified landlords and food vendors near LLRM Medical College & CCS University. 
            Your trusted platform for accommodation and meal subscriptions.
          </p>

          {/* Search Bar */}
          <Card className="mb-12 w-full max-w-4xl border-2 shadow-lg">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
                  <MapPin className="h-4 w-4 text-zinc-400" />
                  <Input placeholder="Location" className="border-0 p-0 focus-visible:ring-0" />
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
                  <Home className="h-4 w-4 text-zinc-400" />
                  <Input placeholder="Property Type" className="border-0 p-0 focus-visible:ring-0" />
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
                  <IndianRupee className="h-4 w-4 text-zinc-400" />
                  <Input placeholder="Budget" className="border-0 p-0 focus-visible:ring-0" />
                </div>
                <Button className="h-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid w-full max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-2xl font-bold text-orange-600">500+</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">Properties</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-2xl font-bold text-blue-600">50+</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">Food Vendors</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-2xl font-bold text-green-600">1000+</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">Happy Users</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-2xl font-bold text-purple-600">4.8★</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="bg-white py-16 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">Popular Categories</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {[
              { icon: "🎓", name: "Student Housing", count: "150+" },
              { icon: "🏢", name: "PG Accommodation", count: "200+" },
              { icon: "🏠", name: "Apartments", count: "100+" },
              { icon: "👨‍👩‍👧", name: "Family Homes", count: "50+" },
              { icon: "🍽️", name: "Food Included", count: "80+" },
            ].map((cat) => (
              <Card key={cat.name} className="cursor-pointer transition-all hover:scale-105 hover:shadow-lg">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-2 text-4xl">{cat.icon}</div>
                  <div className="font-semibold text-zinc-900 dark:text-zinc-50">{cat.name}</div>
                  <div className="text-sm text-zinc-500">{cat.count}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Featured Properties</h2>
            <Link href="/properties">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: "Modern PG near LLRM College",
                location: "Garh Road, Meerut",
                price: "₹6,000",
                rating: 4.5,
                reviews: 23,
                type: "PG",
                verified: true,
                amenities: ["WiFi", "Food", "AC"],
                image: "🏢"
              },
              {
                title: "Spacious 2BHK Apartment",
                location: "Near CCS University",
                price: "₹12,000",
                rating: 4.7,
                reviews: 18,
                type: "Apartment",
                verified: true,
                amenities: ["Parking", "Gym", "24/7 Water"],
                image: "🏠"
              },
              {
                title: "Girls Hostel with Food",
                location: "Civil Lines, Meerut",
                price: "₹8,500",
                rating: 4.8,
                reviews: 31,
                type: "Hostel",
                verified: true,
                amenities: ["Food", "Security", "WiFi"],
                image: "🏘️"
              },
            ].map((property) => (
              <Card key={property.title} className="group overflow-hidden transition-all hover:shadow-xl">
                <div className="relative h-48 bg-gradient-to-br from-orange-100 to-blue-100 dark:from-orange-950 dark:to-blue-950">
                  <div className="flex h-full items-center justify-center text-6xl">{property.image}</div>
                  {property.verified && (
                    <Badge className="absolute right-2 top-2 bg-green-500 text-white">
                      <Shield className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                  <Button size="icon" variant="ghost" className="absolute right-2 top-12 bg-white/80 hover:bg-white dark:bg-zinc-900/80 dark:hover:bg-zinc-900">
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>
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
                    {property.amenities.map((amenity) => (
                      <Badge key={amenity} variant="outline" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-orange-600">{property.price}<span className="text-sm font-normal text-zinc-500">/month</span></div>
                    <Button size="sm" className="bg-gradient-to-r from-orange-500 to-orange-600">View Details</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-gradient-to-br from-orange-50 to-blue-50 py-16 dark:from-zinc-900 dark:to-zinc-950">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">Why Choose Apnaa Ghar?</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              { icon: Shield, title: "Verified Listings", desc: "All properties and vendors are verified by our team" },
              { icon: Users, title: "Trusted Community", desc: "Join 1000+ students and professionals" },
              { icon: Clock, title: "Quick Booking", desc: "Book property visits in just a few clicks" },
              { icon: Utensils, title: "Food Included", desc: "Subscribe to healthy meal plans from local vendors" },
            ].map((item) => (
              <Card key={item.title} className="text-center">
                <CardContent className="pt-6">
                  <div className="mb-4 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                      <item.icon className="h-8 w-8" />
                    </div>
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">{item.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">What Our Users Say</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { name: "Priya Sharma", role: "Medical Student", rating: 5, text: "Found the perfect PG near LLRM College. The verification process made me feel safe!", avatar: "👩‍⚕️" },
              { name: "Rahul Kumar", role: "Working Professional", rating: 5, text: "Great food subscription options! Saves me so much time and the food quality is excellent.", avatar: "👨‍💼" },
              { name: "Anjali Singh", role: "Engineering Student", rating: 5, text: "The platform is so easy to use. Booked a property visit and moved in within a week!", avatar: "👩‍🎓" },
            ].map((testimonial) => (
              <Card key={testimonial.name} className="border-2">
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-blue-100 text-2xl dark:from-orange-950 dark:to-blue-950">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-50">{testimonial.name}</div>
                      <div className="text-sm text-zinc-500">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="mb-3 flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{testimonial.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Ready to Find Your Home?</h2>
          <p className="mb-8 text-lg opacity-90">Join thousands of students and professionals in Meerut</p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/register">
              <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-zinc-100">
                Sign Up Now
              </Button>
            </Link>
            <Link href="/properties">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Browse Properties
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-12 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 text-xl font-bold text-white">
                  अ
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold leading-none text-zinc-900 dark:text-zinc-50">Apnaa Ghar</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">अपना घर</span>
                </div>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Your trusted platform for rental housing and food subscriptions in Meerut.
              </p>
            </div>
            
            <div>
              <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Quick Links</h3>
              <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li><Link href="/properties" className="hover:text-orange-600">Properties</Link></li>
                <li><Link href="/food-vendors" className="hover:text-orange-600">Food Vendors</Link></li>
                <li><Link href="/about" className="hover:text-orange-600">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-orange-600">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">For Users</h3>
              <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li><Link href="/auth/register" className="hover:text-orange-600">Sign Up</Link></li>
                <li><Link href="/auth/login" className="hover:text-orange-600">Login</Link></li>
                <li><Link href="/faq" className="hover:text-orange-600">FAQ</Link></li>
                <li><Link href="/support" className="hover:text-orange-600">Support</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-50">Contact</h3>
              <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li>📍 Meerut, Uttar Pradesh</li>
                <li>📞 +91 98765 43210</li>
                <li>✉️ support@apnaaghar.com</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 border-t border-zinc-200 pt-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            <p>© 2025 Apnaa Ghar. All rights reserved. | <Link href="/privacy" className="hover:text-orange-600">Privacy Policy</Link> | <Link href="/terms" className="hover:text-orange-600">Terms of Service</Link></p>
            <p className="mt-2 text-xs">Built with ❤️ for the Meerut community</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
