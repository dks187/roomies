import { Link } from "react-router";
import { Home, Download, Filter, Calendar, IndianRupee, CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export function PaymentTracking() {
  const payments = [
    {
      id: 1,
      date: "2026-03-15",
      description: "March 2026 Rent",
      property: "2BHK Apartment, Andheri West",
      amount: 25000,
      status: "paid",
      paymentMethod: "UPI",
      transactionId: "TXN123456789",
    },
    {
      id: 2,
      date: "2026-03-10",
      description: "Electricity Bill",
      property: "2BHK Apartment, Andheri West",
      amount: 1500,
      status: "paid",
      paymentMethod: "Net Banking",
      transactionId: "TXN987654321",
    },
    {
      id: 3,
      date: "2026-03-25",
      description: "April 2026 Rent",
      property: "2BHK Apartment, Andheri West",
      amount: 25000,
      status: "pending",
      paymentMethod: "-",
      transactionId: "-",
    },
    {
      id: 4,
      date: "2026-02-15",
      description: "February 2026 Rent",
      property: "2BHK Apartment, Andheri West",
      amount: 25000,
      status: "paid",
      paymentMethod: "UPI",
      transactionId: "TXN456789123",
    },
    {
      id: 5,
      date: "2026-02-28",
      description: "Maintenance Charges",
      property: "2BHK Apartment, Andheri West",
      amount: 2000,
      status: "paid",
      paymentMethod: "Credit Card",
      transactionId: "TXN789123456",
    },
    {
      id: 6,
      date: "2026-01-15",
      description: "January 2026 Rent",
      property: "2BHK Apartment, Andheri West",
      amount: 25000,
      status: "paid",
      paymentMethod: "UPI",
      transactionId: "TXN321654987",
    },
    {
      id: 7,
      date: "2026-01-05",
      description: "Security Deposit",
      property: "2BHK Apartment, Andheri West",
      amount: 50000,
      status: "paid",
      paymentMethod: "Net Banking",
      transactionId: "TXN147258369",
    },
    {
      id: 8,
      date: "2025-12-28",
      description: "Late Payment Fee",
      property: "2BHK Apartment, Andheri West",
      amount: 500,
      status: "failed",
      paymentMethod: "UPI",
      transactionId: "TXN963852741",
    },
  ];

  const stats = {
    totalPaid: payments.filter(p => p.status === "paid").reduce((sum, p) => sum + p.amount, 0),
    pending: payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0),
    failed: payments.filter(p => p.status === "failed").length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
            <CheckCircle className="w-4 h-4" />
            Paid
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">
            <Clock className="w-4 h-4" />
            Pending
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
            <XCircle className="w-4 h-4" />
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-8 h-8 text-[#2563EB]" />
              <span className="text-2xl font-semibold text-gray-900">RoomMate</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/tenant/dashboard">
                <Button variant="outline" className="rounded-xl">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Tracking</h1>
          <p className="text-gray-600">View and manage your payment history</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Paid</div>
                <div className="flex items-center text-2xl font-bold text-gray-900">
                  <IndianRupee className="w-5 h-5" />
                  {stats.totalPaid.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Pending Payments</div>
                <div className="flex items-center text-2xl font-bold text-gray-900">
                  <IndianRupee className="w-5 h-5" />
                  {stats.pending.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Failed Payments</div>
                <div className="text-2xl font-bold text-gray-900">{stats.failed}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
              <Select defaultValue="all">
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
              <Select defaultValue="all-time">
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-time">All Time</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                  <SelectItem value="this-year">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">
              <Filter className="w-4 h-4 mr-2" />
              Apply Filters
            </Button>
            <Button variant="outline" className="rounded-xl">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Payment Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Description</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Property</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Payment Method</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Transaction ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-gray-900">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(payment.date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-900">{payment.description}</td>
                    <td className="py-4 px-6 text-gray-600 text-sm">{payment.property}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center text-[#2563EB] font-semibold">
                        <IndianRupee className="w-4 h-4" />
                        {payment.amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-4 px-6">{getStatusBadge(payment.status)}</td>
                    <td className="py-4 px-6 text-gray-600">{payment.paymentMethod}</td>
                    <td className="py-4 px-6 text-gray-600 text-sm font-mono">{payment.transactionId}</td>
                    <td className="py-4 px-6">
                      {payment.status === "pending" ? (
                        <Button className="bg-[#10B981] hover:bg-[#059669] rounded-xl text-sm">
                          Pay Now
                        </Button>
                      ) : payment.status === "paid" ? (
                        <Button variant="outline" className="rounded-xl text-sm">
                          <Download className="w-4 h-4 mr-1" />
                          Receipt
                        </Button>
                      ) : (
                        <Button variant="outline" className="rounded-xl text-sm">
                          Retry
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {payments.length} of {payments.length} payments
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-xl" disabled>
                Previous
              </Button>
              <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">1</Button>
              <Button variant="outline" className="rounded-xl" disabled>
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
