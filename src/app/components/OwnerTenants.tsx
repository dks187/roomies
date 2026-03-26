import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Home, Phone, Mail, MapPin, Calendar, IndianRupee } from "lucide-react";
import { Button } from "./ui/button";
import { getTenants } from "../lib/api";

export function OwnerTenants() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setError("");
      try {
        const response = await getTenants();
        setAssignments(response.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tenants.");
        setAssignments([]);
      }
    };

    load();
  }, []);

  const tenants = useMemo(
    () =>
      assignments.map((item) => ({
        id: item.tenant_id,
        name: item.tenants?.users?.name || "Tenant",
        email: item.tenants?.users?.email || "-",
        phone: item.tenants?.users?.contact_no || "-",
        property: `Room ${item.rooms?.room_number || item.room_id}`,
        rentAmount: Number(item.rooms?.rent_amount) || 0,
        moveInDate: item.tenants?.move_in_date || new Date().toISOString(),
        leaseEnd: item.tenants?.move_in_date || new Date().toISOString(),
        status: "Active",
        paymentStatus: "-",
      })),
    [assignments]
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-8 h-8 text-[#2563EB]" />
              <span className="text-2xl font-semibold text-gray-900">RoomMate</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/owner/dashboard">
                <Button variant="outline" className="rounded-xl">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Tenants</h1>
          <p className="text-gray-600">{tenants.length} active tenants</p>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-lg transition">
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="w-16 h-16 bg-gradient-to-br from-[#2563EB] to-[#1e40af] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {tenant.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{tenant.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    tenant.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-700"
                  }`}>
                    {tenant.status}
                  </span>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>{tenant.property}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  <span>{tenant.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span>{tenant.phone}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 p-4 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-xs text-gray-600 mb-1">Monthly Rent</div>
                  <div className="flex items-center text-[#2563EB] font-semibold">
                    <IndianRupee className="w-4 h-4" />
                    <span>{tenant.rentAmount.toLocaleString()}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-600 mb-1">Payment Status</div>
                  <div className={`text-sm font-semibold ${
                    tenant.paymentStatus === "Paid"
                      ? "text-green-600"
                      : "text-yellow-600"
                  }`}>
                    {tenant.paymentStatus}
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Move-in Date:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(tenant.moveInDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Lease Ends:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(tenant.leaseEnd).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-xl text-sm">
                  Contact
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl text-sm">
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
