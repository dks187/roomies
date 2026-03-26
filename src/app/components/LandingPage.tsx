import { Search, Home, Users, Shield, MapPin, IndianRupee } from "lucide-react";
import { Link } from "react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function LandingPage() {
  const featuredRooms = [
    {
      id: 1,
      image: "modern apartment mumbai",
      title: "Spacious 2BHK in Andheri",
      location: "Andheri West, Mumbai",
      price: 25000,
      type: "Apartment",
      available: true,
    },
    {
      id: 2,
      image: "cozy room bangalore",
      title: "Cozy Single Room in Koramangala",
      location: "Koramangala, Bangalore",
      price: 12000,
      type: "Single Room",
      available: true,
    },
    {
      id: 3,
      image: "luxury flat delhi",
      title: "Luxury Flat in South Delhi",
      location: "Greater Kailash, Delhi",
      price: 35000,
      type: "Apartment",
      available: true,
    },
    {
      id: 4,
      image: "modern room pune",
      title: "Modern Room in Hinjewadi",
      location: "Hinjewadi, Pune",
      price: 10000,
      type: "Single Room",
      available: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Home className="w-8 h-8 text-[#2563EB]" />
            <span className="text-2xl font-semibold text-gray-900">RoomMate</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-[#2563EB] transition">Features</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-[#2563EB] transition">How It Works</a>
            <a href="#contact" className="text-gray-600 hover:text-[#2563EB] transition">Contact</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="outline" className="rounded-xl">Login</Button>
            </Link>
            <Link to="/login">
              <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#2563EB] to-[#1e40af] text-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">Find Your Perfect Room & Roommate</h1>
            <p className="text-xl mb-8 text-blue-100">
              Connect with verified owners and compatible roommates. Your ideal living space is just a search away.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-2xl p-4 flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <Input 
                  placeholder="Location (e.g., Mumbai, Bangalore, Delhi)" 
                  className="border-0 bg-transparent text-gray-900 placeholder:text-gray-500 focus-visible:ring-0"
                />
              </div>
              <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <IndianRupee className="w-5 h-5 text-gray-400" />
                <Input 
                  placeholder="Budget (₹)" 
                  className="border-0 bg-transparent text-gray-900 placeholder:text-gray-500 focus-visible:ring-0"
                />
              </div>
              <Link to="/rooms" className="shrink-0">
                <Button className="w-full md:w-auto bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl px-8 h-full">
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </Link>
            </div>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/rooms">
                <Button className="bg-[#10B981] hover:bg-[#059669] rounded-xl px-8 py-6 text-lg">
                  <Home className="w-5 h-5 mr-2" />
                  Browse Rooms
                </Button>
              </Link>
              <Link to="/roommates">
                <Button variant="outline" className="bg-white text-[#2563EB] hover:bg-gray-50 rounded-xl px-8 py-6 text-lg">
                  <Users className="w-5 h-5 mr-2" />
                  Find Roommates
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose RoomMate?</h2>
            <p className="text-xl text-gray-600">Everything you need to find your perfect living space</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition">
              <div className="w-16 h-16 bg-[#2563EB] bg-opacity-10 rounded-xl flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-[#2563EB]" />
              </div>
              <h3 className="text-2xl font-semibold mb-4">Verified Listings</h3>
              <p className="text-gray-600">All rooms and owners are verified for your safety and peace of mind.</p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition">
              <div className="w-16 h-16 bg-[#10B981] bg-opacity-10 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-[#10B981]" />
              </div>
              <h3 className="text-2xl font-semibold mb-4">Smart Matching</h3>
              <p className="text-gray-600">Find compatible roommates based on lifestyle and preferences.</p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition">
              <div className="w-16 h-16 bg-[#2563EB] bg-opacity-10 rounded-xl flex items-center justify-center mb-6">
                <Home className="w-8 h-8 text-[#2563EB]" />
              </div>
              <h3 className="text-2xl font-semibold mb-4">Easy Management</h3>
              <p className="text-gray-600">Track payments, maintenance requests, and more in one place.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rooms Section */}
      <section className="py-20 bg-[#F3F4F6]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">Featured Rooms</h2>
              <p className="text-xl text-gray-600">Handpicked rooms available now</p>
            </div>
            <Link to="/rooms">
              <Button variant="outline" className="rounded-xl">View All</Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredRooms.map((room) => (
              <Link key={room.id} to={`/rooms/${room.id}`}>
                <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition group">
                  <div className="relative h-48 overflow-hidden">
                    <ImageWithFallback
                      src={`https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop`}
                      alt={room.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                    />
                    <div className="absolute top-4 right-4 bg-[#10B981] text-white px-3 py-1 rounded-full text-sm">
                      Available
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{room.title}</h3>
                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="text-sm">{room.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-[#2563EB]">
                        <IndianRupee className="w-5 h-5" />
                        <span className="font-semibold text-xl">{room.price.toLocaleString()}</span>
                        <span className="text-gray-500 text-sm ml-1">/month</span>
                      </div>
                      <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                        {room.type}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get started in three simple steps</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-20 h-20 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-2xl font-semibold mb-4">Create Account</h3>
              <p className="text-gray-600">Sign up as a tenant or owner and complete your profile</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-2xl font-semibold mb-4">Search & Match</h3>
              <p className="text-gray-600">Browse rooms or find roommates that match your preferences</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-2xl font-semibold mb-4">Move In</h3>
              <p className="text-gray-600">Connect, schedule visits, and move into your new home</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#2563EB] to-[#1e40af] text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Find Your Perfect Room?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of happy tenants and owners on RoomMate
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button className="bg-white text-[#2563EB] hover:bg-gray-100 rounded-xl px-10 py-6 text-lg">
                Get Started Free
              </Button>
            </Link>
            <Link to="/rooms">
              <Button variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-[#2563EB] rounded-xl px-10 py-6 text-lg">
                Browse Listings
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Home className="w-6 h-6 text-[#2563EB]" />
                <span className="text-xl font-semibold text-white">RoomMate</span>
              </div>
              <p className="text-sm">Making room rental and roommate matching simple and secure.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Tenants</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Search Rooms</a></li>
                <li><a href="#" className="hover:text-white">Find Roommates</a></li>
                <li><a href="#" className="hover:text-white">Saved Listings</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Owners</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">List Your Room</a></li>
                <li><a href="#" className="hover:text-white">Manage Tenants</a></li>
                <li><a href="#" className="hover:text-white">Track Payments</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2026 RoomMate. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
