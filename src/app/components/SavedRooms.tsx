import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Home, Heart, MapPin, IndianRupee, X } from "lucide-react";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getSavedRooms, unsaveRoom } from "../lib/api";
import { isAuthenticated } from "../lib/auth";

export function SavedRooms() {
  const [savedRooms, setSavedRooms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadSavedRooms = async () => {
    if (!isAuthenticated()) {
      setError("Please login to view saved rooms.");
      setSavedRooms([]);
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await getSavedRooms();
      setSavedRooms(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load saved rooms.");
      setSavedRooms([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSavedRooms();
  }, []);

  const handleRemove = async (roomId: number) => {
    try {
      await unsaveRoom(roomId);
      setSavedRooms((prev) => prev.filter((room) => room.rooms?.room_id !== roomId && room.room_id !== roomId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove room.");
    }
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
              <Link to="/tenant/dashboard">
                <Button variant="outline" className="rounded-xl">Dashboard</Button>
              </Link>
              <Link to="/rooms">
                <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">Browse More</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Saved Rooms</h1>
          <p className="text-gray-600">{savedRooms.length} properties saved</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading && <div className="mb-4 text-sm text-gray-600">Loading saved rooms...</div>}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedRooms.map((saved) => {
            const room = saved.rooms || {};
            const roomId = room.room_id || saved.room_id;
            const landlord = room.landlords || {};

            return (
            <div key={saved.id || roomId} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition group">
              <Link to={`/rooms/${roomId}`}>
                <div className="relative h-56 overflow-hidden">
                  <ImageWithFallback
                    src={`https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop`}
                    alt={`Room ${room.room_number || roomId}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleRemove(roomId);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition"
                  >
                    <Heart className="w-5 h-5 text-red-500 fill-current" />
                  </button>
                </div>
              </Link>
              <div className="p-5">
                <Link to={`/rooms/${roomId}`}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 hover:text-[#2563EB]">
                    {`Room ${room.room_number || roomId}`}
                  </h3>
                </Link>
                <div className="flex items-center text-gray-600 mb-3">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span className="text-sm">{`${landlord.street || "Locality"}, ${landlord.city || "City"}`}</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center text-[#2563EB]">
                    <IndianRupee className="w-5 h-5" />
                    <span className="font-semibold text-xl">{Number(room.rent_amount || 0).toLocaleString()}</span>
                    <span className="text-gray-500 text-sm ml-1">/month</span>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                    Room
                  </span>
                </div>
                <div className="mt-4">
                  <Button
                    onClick={() => handleRemove(roomId)}
                    variant="outline"
                    className="w-full rounded-xl text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          )})}
        </div>
      </div>
    </div>
  );
}
