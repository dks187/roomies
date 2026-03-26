import { useState } from "react";
import { Link } from "react-router";
import { Home, Plus, List, Users, CreditCard, Wrench, User, LogOut, Menu, X, IndianRupee, TrendingUp, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { getAuthUser } from "../lib/auth";

export function OwnerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const authUser = getAuthUser();

  const stats = [
    { label: "Total Listings", value: "8", icon: Home, color: "bg-blue-500" },
    { label: "Active Tenants", value: "12", icon: Users, color: "bg-green-500" },
    { label: "Monthly Revenue", value: "₹1,85,000", icon: TrendingUp, color: "bg-purple-500" },
    { label: "Pending Requests", value: "5", icon: Wrench, color: "bg-orange-500" },
  ];

  const recentListings = [
    { id: 1, title: "2BHK in Andheri", status: "Occupied", rent: 25000, tenant: "Rahul Sharma" },
    { id: 2, title: "Single Room in Koramangala", status: "Vacant", rent: 12000, tenant: "-" },
    { id: 3, title: "Flat in South Delhi", status: "Occupied", rent: 35000, tenant: "Priya Patel" },
  ];

  const recentPayments = [
    { id: 1, tenant: "Rahul Sharma", amount: 25000, date: "2026-03-15", status: "Received" },
    { id: 2, tenant: "Priya Patel", amount: 35000, date: "2026-03-12", status: "Received" },
    { id: 3, tenant: "Amit Kumar", amount: 18000, date: "2026-03-10", status: "Pending" },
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
            <Link to="/owner/dashboard">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#2563EB] text-white">
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </div>
            </Link>
            <Link to="/owner/add-room">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Plus className="w-5 h-5" />
                <span>Add Room</span>
              </div>
            </Link>
            <Link to="/owner/listings">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <List className="w-5 h-5" />
                <span>Manage Listings</span>
              </div>
            </Link>
            <Link to="/owner/tenants">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 transition">
                <Users className="w-5 h-5" />
                <span>Tenants</span>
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
                <span>Maintenance</span>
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
                <h1 className="text-2xl font-bold text-gray-900">Owner Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {authUser?.name || "Owner"}!</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/owner/add-room">
                <Button className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Room
                </Button>
              </Link>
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
            {/* Recent Listings */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Your Listings</h2>
                <Link to="/owner/listings">
                  <Button variant="outline" className="rounded-xl">View All</Button>
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Property</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Rent</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tenant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentListings.map((listing) => (
                      <tr key={listing.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 font-medium text-gray-900">{listing.title}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            listing.status === "Occupied"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}>
                            {listing.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center text-[#2563EB]">
                            <IndianRupee className="w-4 h-4" />
                            <span className="font-semibold">{listing.rent.toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{listing.tenant}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Payments</h2>
              </div>
              <div className="space-y-4">
                {recentPayments.map((payment) => (
                  <div key={payment.id} className={`p-4 rounded-xl border ${
                    payment.status === "Received"
                      ? "bg-green-50 border-green-200"
                      : "bg-yellow-50 border-yellow-200"
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900 text-sm">{payment.tenant}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        payment.status === "Received"
                          ? "bg-green-200 text-green-800"
                          : "bg-yellow-200 text-yellow-800"
                      }`}>
                        {payment.status}
                      </span>
                    </div>
                    <div className="flex items-center text-[#2563EB] mb-1">
                      <IndianRupee className="w-4 h-4" />
                      <span className="font-bold">{payment.amount.toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-gray-600">
                      {new Date(payment.date).toLocaleDateString('en-IN')}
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
              <Link to="/owner/add-room">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Plus className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Add Room</div>
                </div>
              </Link>
              <Link to="/owner/listings">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <List className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Manage Listings</div>
                </div>
              </Link>
              <Link to="/owner/tenants">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Users className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">View Tenants</div>
                </div>
              </Link>
              <Link to="/maintenance">
                <div className="p-6 border-2 border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition text-center">
                  <Wrench className="w-8 h-8 mx-auto mb-3 text-[#2563EB]" />
                  <div className="font-semibold text-gray-900">Maintenance</div>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
