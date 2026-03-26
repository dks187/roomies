import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Home, Plus, Wrench, Clock, CheckCircle, XCircle, AlertCircle, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { createMaintenanceRequest, getMaintenanceRequests } from "../lib/api";

export function MaintenanceRequest() {
  const [showForm, setShowForm] = useState(false);
  const [requestsRaw, setRequestsRaw] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [issueTitle, setIssueTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [description, setDescription] = useState("");
  const [roomId, setRoomId] = useState("");
  const [landlordId, setLandlordId] = useState("");

  const requests = useMemo(
    () =>
      requestsRaw.map((req) => {
        // Extract landlord data from nested rooms relationship
        const landlordData = req.rooms?.landlords?.users || {};
        const landlordName = landlordData.name || 'Property Owner';
        
        return {
          id: req.req_id,
          title: req.description?.split(".")[0] || "Maintenance Request",
          category: "General",
          description: req.description,
          status: req.status,
          priority: req.priority,
          createdAt: req.created_at,
          updatedAt: req.updated_at,
          assignedTo: landlordName,
          property: `Room ${req.room_id}`,
        };
      }),
    [requestsRaw]
  );

  const loadRequests = async () => {
    setError("");
    setIsLoading(true);
    try {
      const response = await getMaintenanceRequests();
      setRequestsRaw(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests.");
      setRequestsRaw([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!description || !roomId || !landlordId) {
      setError("Description, room ID, and landlord ID are required.");
      return;
    }

    try {
      const payloadDescription = issueTitle ? `${issueTitle}. ${description}` : description;
      await createMaintenanceRequest({
        description: payloadDescription,
        room_id: Number(roomId),
        landlord_id: Number(landlordId),
        priority,
      });

      setIssueTitle("");
      setDescription("");
      setRoomId("");
      setLandlordId("");
      setShowForm(false);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create maintenance request.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
            <CheckCircle className="w-4 h-4" />
            Completed
          </span>
        );
      case "in-progress":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
            <Clock className="w-4 h-4" />
            In Progress
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">
            <AlertCircle className="w-4 h-4" />
            Pending
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
            <XCircle className="w-4 h-4" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">High</span>;
      case "medium":
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Medium</span>;
      case "low":
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">Low</span>;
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Maintenance Requests</h1>
            <p className="text-gray-600">Submit and track your maintenance issues</p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#10B981] hover:bg-[#059669] rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {isLoading && <div className="mb-4 text-sm text-gray-600">Loading requests...</div>}

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {requests.filter(r => r.status === "pending").length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {requests.filter(r => r.status === "in-progress").length}
                </div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {requests.filter(r => r.status === "completed").length}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Wrench className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{requests.length}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Request Form */}
          {showForm && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Submit New Request</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Issue Title</Label>
                    <Input
                      id="title"
                      placeholder="Brief description of the issue"
                      value={issueTitle}
                      onChange={(e) => setIssueTitle(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="plumbing">Plumbing</SelectItem>
                        <SelectItem value="electrical">Electrical</SelectItem>
                        <SelectItem value="carpentry">Carpentry</SelectItem>
                        <SelectItem value="painting">Painting</SelectItem>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High - Urgent</SelectItem>
                        <SelectItem value="medium">Medium - Normal</SelectItem>
                        <SelectItem value="low">Low - Can Wait</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="description">Detailed Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Provide detailed information about the issue"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="rounded-xl min-h-32"
                    />
                  </div>

                  <div>
                    <Label htmlFor="room-id">Room ID</Label>
                    <Input
                      id="room-id"
                      type="number"
                      placeholder="e.g., 1"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="landlord-id">Landlord ID</Label>
                    <Input
                      id="landlord-id"
                      type="number"
                      placeholder="e.g., 1"
                      value={landlordId}
                      onChange={(e) => setLandlordId(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div>
                    <Label htmlFor="photos">Upload Photos (Optional)</Label>
                    <div className="mt-2 border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#2563EB] transition cursor-pointer">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" className="flex-1 bg-[#10B981] hover:bg-[#059669] rounded-xl">
                      Submit Request
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      className="rounded-xl"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Request List */}
          <div className={showForm ? "lg:col-span-2" : "lg:col-span-3"}>
            <div className="space-y-6">
              {requests.map((request) => (
                <div key={request.id} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{request.title}</h3>
                        {getPriorityBadge(request.priority)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <span className="px-2 py-1 bg-gray-100 rounded-full">{request.category}</span>
                        <span>•</span>
                        <span>{request.property}</span>
                      </div>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  <p className="text-gray-700 mb-4">{request.description}</p>

                  {request.status === "rejected" && request.rejectionReason && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                      <div className="flex items-start gap-2">
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-red-900 text-sm">Rejection Reason</div>
                          <div className="text-red-700 text-sm mt-1">{request.rejectionReason}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid md:grid-cols-3 gap-4 py-4 border-t border-gray-200">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Created</div>
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(request.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Last Updated</div>
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(request.updatedAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Assigned To</div>
                      <div className="text-sm font-medium text-gray-900">{request.assignedTo}</div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <Button variant="outline" className="rounded-xl text-sm">
                      View Details
                    </Button>
                    {request.status === "pending" && (
                      <Button variant="outline" className="rounded-xl text-sm text-red-600 hover:text-red-700">
                        Cancel Request
                      </Button>
                    )}
                    {request.status === "completed" && (
                      <Button className="bg-[#10B981] hover:bg-[#059669] rounded-xl text-sm">
                        Mark as Resolved
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
