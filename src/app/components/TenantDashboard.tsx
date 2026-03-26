import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Home, Search, Users, Heart, CreditCard, Wrench, User, LogOut, Menu, X, MapPin, IndianRupee, Calendar, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getAuthUser } from "../lib/auth";

export function TenantDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const authUser = getAuthUser();
  const navigate = useNavigate();

  const stats = [
    { label: "Saved Rooms", value: "12", icon: Heart, color: "bg-red-500" },
    { label: "Active Applications", value: "3", icon: Search, color: "bg-blue-500" },
    { label: "Pending Payments", value: "1", icon: CreditCard, color: "bg-green-500" },
    { label: "Maintenance Requests", value: "2", icon: Wrench, color: "bg-orange-500" },
  ];

  const recentRooms = [
    {
      id: 1,
      title: "Modern 2BHK in Andheri",
      location: "Andheri West, Mumbai",
      price: 25000,
      image: "modern apartment interior",
    },
    {
      id: 2,
      title: "Cozy Room in Koramangala",
      location: "Koramangala, Bangalore",
      price: 12000,
      image: "cozy bedroom",
    },
  ];

  const upcomingPayments = [
    { id: 1, title: "March Rent", amount: 25000, dueDate: "2026-03-25", status: "pending" },
    { id: 2, title: "Electricity Bill", amount: 1500, dueDate: "2026-03-28", status: "pending" },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-72 bg-white shadow-lg transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b">
            <Link to="/" className="flex items-center gap-3">
              <Home className="w-8 h-8 text-[#2563EB]" />
              <span className="text-2xl font-bold text-gray-900">RoomMate</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <Link to="/tenant/dashboard">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#2563EB] text-white">
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </div>
            </Link>
            <Link to="/rooms">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Search className="w-5 h-5" />
                <span>Search Rooms</span>
              </div>
            </Link>
            <Link to="/roommates">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Users className="w-5 h-5" />
                <span>Search Roommates</span>
              </div>
            </Link>
            <Link to="/saved-rooms">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Heart className="w-5 h-5" />
                <span>Saved Rooms</span>
              </div>
            </Link>
            <Link to="/payments">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <CreditCard className="w-5 h-5" />
                <span>Payments</span>
              </div>
            </Link>
            <Link to="/maintenance">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Wrench className="w-5 h-5" />
                <span>Maintenance Requests</span>
              </div>
            </Link>
            <Link to="/chat">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <MessageCircle className="w-5 h-5" />
                <span>Messages</span>
              </div>
            </Link>
            <Link to="/profile">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <User className="w-5 h-5" />
                <span>Profile</span>
              </div>
            </Link>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t">
            <Link to="/login">
              <Button variant="outline" className="w-full rounded-xl justify-start">
                <LogOut className="w-5 h-5 mr-3" />
                Logout
              </Button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="lg:ml-72">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-20">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Tenant Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {authUser?.name || "User"}!</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/rooms")} className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                <Search className="w-4 h-4 mr-2" />
                Find Rooms
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 ${stat.color} bg-opacity-10 rounded-xl flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                  <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                </div>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent Rooms */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recently Viewed Rooms</h2>
                <Link to="/rooms">
                  <Button variant="outline" className="rounded-xl">View All</Button>
                </Link>
              </div>
              <div className="space-y-4">
                {recentRooms.map((room) => (
                  <Link key={room.id} to={`/rooms/${room.id}`}>
                    <div className="flex gap-4 p-4 rounded-xl border border-gray-200 hover:border-[#2563EB] hover:shadow-md transition">
                      <div className="w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
                        <ImageWithFallback
                          src={`https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200&h=150&fit=crop`}
                          alt={room.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">{room.title}</h3>
                        <div className="flex items-center text-gray-600 text-sm mb-2">
                          <MapPin className="w-4 h-4 mr-1" />
                          {room.location}
                        </div>
                        <div className="flex items-center text-[#2563EB]">
                          <IndianRupee className="w-4 h-4" />
                          <span className="font-semibold">{room.price.toLocaleString()}</span>
                          <span className="text-gray-500 text-sm ml-1">/month</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Upcoming Payments */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Upcoming Payments</h2>
              </div>
              <div className="space-y-4">
                {upcomingPayments.map((payment) => (
                  <div key={payment.id} className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900">{payment.title}</span>
                      <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full">
                        Pending
                      </span>
                    </div>
                    <div className="flex items-center text-[#2563EB] mb-2">
                      <IndianRupee className="w-4 h-4" />
                      <span className="font-bold">{payment.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      Due: {new Date(payment.dueDate).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                ))}
                <Link to="/payments">
                  <Button className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">
                    View All Payments
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/rooms">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Search className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Search Rooms</div>
                </div>
              </Link>
              <Link to="/roommates">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Users className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Find Roommates</div>
                </div>
              </Link>
              <Link to="/maintenance">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Wrench className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Report Issue</div>
                </div>
              </Link>
              <Link to="/chat">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <MessageCircle className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Messages</div>
                </div>
              </Link>
              <Link to="/profile">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <User className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Edit Profile</div>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
