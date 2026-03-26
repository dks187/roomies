import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Home, Edit, Trash2, Eye, MapPin, IndianRupee } from "lucide-react";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { deleteRoom, getMyListings } from "../lib/api";

export function ManageListings() {
  const [listings, setListings] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const loadListings = async () => {
    setError("");
    setIsLoading(true);
    try {
      const response = await getMyListings();
      setListings(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load listings.");
      setListings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const mappedListings = useMemo(
    () =>
      listings.map((listing) => {
        // Try to load stored images from localStorage
        let thumbnailImage = `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200&h=200&fit=crop`;
        try {
          const roomNumber = listing.room_number || '';
          const imagesKey = `room_images_${roomNumber}`;
          const stored = localStorage.getItem(imagesKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            const images = Array.isArray(parsed.images) ? parsed.images : [];
            if (images.length > 0) {
              thumbnailImage = images[0]; // Use first image as thumbnail
            }
          }
        } catch (e) {
          // Silently ignore errors, use Unsplash fallback
        }

        return {
          id: listing.room_id,
          title: `Room ${listing.room_number}`,
          location: `${listing.landlords?.street || "Locality"}, ${listing.landlords?.city || "City"}`,
          rent: Number(listing.rent_amount) || 0,
          status: listing.tenant_room_assignments?.length ? "Occupied" : "Vacant",
          tenant:
            listing.tenant_room_assignments?.[0]?.tenants?.users?.name ||
            listing.tenant_room_assignments?.[0]?.tenants?.user?.name ||
            "-",
          image: thumbnailImage,
          views: 0,
          inquiries: listing.tenant_room_assignments?.length || 0,
        };
      }),
    [listings]
  );

  const handleDelete = async (roomId: number) => {
    try {
      await deleteRoom(roomId);
      setListings((prev) => prev.filter((item) => item.room_id !== roomId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete room.");
    }
  };

  const handleEdit = (roomId: number) => {
    navigate(`/owner/edit-room/${roomId}`);
  };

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
              <Link to="/owner/add-room">
                <Button className="bg-[#10B981] hover:bg-[#059669] rounded-xl">Add New Room</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Listings</h1>
          <p className="text-gray-600">{mappedListings.length} active properties</p>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {isLoading && <div className="mb-4 text-sm text-gray-600">Loading listings...</div>}

        <div className="space-y-6">
          {mappedListings.map((listing) => (
            <div key={listing.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition">
              <div className="grid md:grid-cols-5 gap-6 p-6">
                <div className="md:col-span-2">
                  <div className="flex gap-4">
                    <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={listing.image}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h3>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="text-sm">{listing.location}</span>
                      </div>
                      <div className="flex items-center text-[#2563EB]">
                        <IndianRupee className="w-4 h-4" />
                        <span className="font-semibold">{listing.rent.toLocaleString()}</span>
                        <span className="text-gray-500 text-sm ml-1">/month</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-gray-900">{listing.views}</div>
                      <div className="text-xs text-gray-600">Views</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <div className="text-2xl font-bold text-gray-900">{listing.inquiries}</div>
                      <div className="text-xs text-gray-600">Inquiries</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <div className={`text-sm font-semibold px-3 py-1 rounded-full ${
                        listing.status === "Occupied"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {listing.status}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">Status</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <div className="text-sm font-semibold text-gray-900">{listing.tenant}</div>
                      <div className="text-xs text-gray-600">Tenant</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link to={`/rooms/${listing.id}`} className="flex-1">
                      <Button variant="outline" className="w-full rounded-xl">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </Link>
                    <Button onClick={() => handleEdit(listing.id)} variant="outline" className="flex-1 rounded-xl">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button onClick={() => handleDelete(listing.id)} variant="outline" className="rounded-xl text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
