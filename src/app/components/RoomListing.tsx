import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Home, Search, MapPin, IndianRupee, Filter, X, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getRooms, saveRoom } from "../lib/api";
import { isAuthenticated } from "../lib/auth";

export function RoomListing() {
  const [showFilters, setShowFilters] = useState(true);
  const [budgetRange, setBudgetRange] = useState([5000, 50000]);
  const [searchText, setSearchText] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedRoomType, setSelectedRoomType] = useState("all");
  const [selectedAvailability, setSelectedAvailability] = useState("all");
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(true);
  const [roomAmenities, setRoomAmenities] = useState<string[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [savedRoomIds, setSavedRoomIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedRooms = useMemo(
    () =>
      rooms.map((room) => {
        // Handle both old structure (with landlords) and new structure (direct fields)
        const landlordProfile = room.landlords?.users || {};
        const locality = room.locality || room.landlords?.street || "Locality not provided";
        const city = room.city || room.landlords?.city || "Unknown city";

        const roomType = (room.room_type || room.property_type || room.bhk || "Room").toString().toLowerCase();
        const normalizedType = roomType.includes("single")
          ? "single"
          : roomType.includes("shared")
          ? "shared"
          : roomType.includes("studio")
          ? "studio"
          : roomType.includes("apartment")
          ? "apartment"
          : "room";

        // Try to load stored images from localStorage
        let thumbnailImage = `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop`;
        try {
          const roomNumber = room.room_number || '';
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
          id: room.room_id,
          title: room.title || `Room ${room.room_number}`,
          location: `${locality}, ${city}`,
          city,
          price: Number(room.rent_amount) || 0,
          type: normalizedType,
          bhk: room.bhk || "Room",
          available: room.available ?? true,
          amenities: room.amenities || ["WiFi", "Verified", "Support"],
          ownerName: room.ownerName || landlordProfile.name || "Owner",
          description: room.description || "",
          image: thumbnailImage
        };
      }),
    [rooms]
  );

  const filteredRooms = useMemo(
    () =>
      normalizedRooms.filter((room) => {
        // text search filter
        if (searchText.trim()) {
          const search = searchText.toLowerCase();
          if (
            !room.title.toLowerCase().includes(search) &&
            !room.location.toLowerCase().includes(search) &&
            !room.ownerName.toLowerCase().includes(search)
          ) {
            return false;
          }
        }

        // city filter
        if (selectedCity !== "all" && !room.city.toLowerCase().includes(selectedCity)) {
          return false;
        }

        // room type filter
        if (selectedRoomType !== "all" && room.type !== selectedRoomType) {
          return false;
        }

        // availability filter (both toggle and drop-down)
        if (showOnlyAvailable && !room.available) {
          return false;
        }
        if (selectedAvailability !== "all") {
          if (selectedAvailability === "immediate" && !room.available) {
            return false;
          }
          if (selectedAvailability === "within-week" || selectedAvailability === "within-month") {
            // this is example logic; adapt to real room.available info in your API
            return room.available;
          }
        }

        // budget range filter
        if (room.price < budgetRange[0] || room.price > budgetRange[1]) {
          return false;
        }

        return true;
      }),
    [normalizedRooms, searchText, selectedCity, budgetRange]
  );

  const loadRooms = async () => {
    setError("");
    setIsLoading(true);
    try {
      const response = await getRooms({
        search: searchText || undefined,
        min_price: budgetRange[0],
        max_price: budgetRange[1]
      });
      setRooms(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load rooms.");
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSaveRoom = async (roomId: number) => {
    if (!isAuthenticated()) {
      setError("Please login first to save rooms.");
      return;
    }

    try {
      await saveRoom(roomId);
      setSavedRoomIds((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save room.");
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextPage = () => {
    setCurrentPage(currentPage + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
              <Link to="/profile">
                <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">Profile</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by location, area, or property name..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="border-0 bg-transparent focus-visible:ring-0"
              />
            </div>
            <Button className="bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl px-8" onClick={loadRooms}>
              <Search className="w-5 h-5 mr-2" />
              Search
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-xl lg:hidden"
            >
              <Filter className="w-5 h-5 mr-2" />
              Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filter Panel */}
          {showFilters && (
            <aside className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Location */}
                  <div>
                    <Label className="mb-3 block">Location</Label>
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Cities</SelectItem>
                        <SelectItem value="mumbai">Mumbai</SelectItem>
                        <SelectItem value="bangalore">Bangalore</SelectItem>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="pune">Pune</SelectItem>
                        <SelectItem value="hyderabad">Hyderabad</SelectItem>
                        <SelectItem value="kerala">Kerala</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Room Type */}
                  <div>
                    <Label className="mb-3 block">Room Type</Label>
                    <Select value={selectedRoomType} onValueChange={setSelectedRoomType}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="single">Single Room</SelectItem>
                        <SelectItem value="shared">Shared Room</SelectItem>
                        <SelectItem value="apartment">Apartment</SelectItem>
                        <SelectItem value="studio">Studio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Availability */}
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={showOnlyAvailable}
                      onCheckedChange={(checked) => setShowOnlyAvailable(Boolean(checked))}
                    />
                    <Label>Show only available rooms</Label>
                  </div>

                  {/* Budget Range */}
                  <div>
                    <Label className="mb-3 block">Budget Range</Label>
                    <div className="space-y-4">
                      <Slider
                        value={budgetRange}
                        onValueChange={setBudgetRange}
                        min={0}
                        max={100000}
                        step={1000}
                        className="w-full"
                      />
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center text-gray-700">
                          <IndianRupee className="w-4 h-4" />
                          <span>{budgetRange[0].toLocaleString()}</span>
                        </div>
                        <span className="text-gray-400">-</span>
                        <div className="flex items-center text-gray-700">
                          <IndianRupee className="w-4 h-4" />
                          <span>{budgetRange[1].toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Room Type */}
                  <div>
                    <Label className="mb-3 block">Room Type</Label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="single">Single Room</SelectItem>
                        <SelectItem value="shared">Shared Room</SelectItem>
                        <SelectItem value="apartment">Apartment</SelectItem>
                        <SelectItem value="studio">Studio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* BHK Type */}
                  <div>
                    <Label className="mb-3 block">BHK Type</Label>
                    <div className="space-y-3">
                      {["1RK", "1BHK", "2BHK", "3BHK", "3BHK+"].map((bhk) => (
                        <label key={bhk} className="flex items-center gap-2">
                          <Checkbox className="rounded" />
                          <span className="text-sm text-gray-700">{bhk}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div>
                    <Label className="mb-3 block">Availability</Label>
                    <Select value={selectedAvailability} onValueChange={setSelectedAvailability}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select availability" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="immediate">Immediate</SelectItem>
                        <SelectItem value="within-week">Within a Week</SelectItem>
                        <SelectItem value="within-month">Within a Month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Amenities */}
                  <div>
                    <Label className="mb-3 block">Amenities</Label>
                    <div className="space-y-3">
                      {["WiFi", "AC", "Parking", "Furnished", "Gym", "Security"].map((amenity) => (
                        <label key={amenity} className="flex items-center gap-2">
                          <Checkbox className="rounded" />
                          <span className="text-sm text-gray-700">{amenity}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <Button
                      variant="outline"
                      className="w-full rounded-xl"
                      onClick={() => {
                        setSelectedCity("all");
                        setBudgetRange([5000, 50000]);
                        setSearchText("");
                        setSelectedRoomType("all");
                        setSelectedAvailability("all");
                        setShowOnlyAvailable(true);
                        setRoomAmenities([]);
                      }}
                    >
                      Reset All
                    </Button>
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Room Cards */}
          <div className={showFilters ? "lg:col-span-3" : "lg:col-span-4"}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Available Rooms</h1>
                <p className="text-gray-600">{filteredRooms.length} properties found</p>
              </div>
              <Select defaultValue="relevance">
                <SelectTrigger className="w-48 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Most Relevant</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {isLoading && <div className="mb-4 text-sm text-gray-600">Loading rooms...</div>}

            {filteredRooms.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <p className="text-gray-500">No rooms match your filters</p>
              </div>
            )}

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredRooms.slice((currentPage - 1) * 6, currentPage * 6).map((room) => (
                <div key={room.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition group">
                  <Link to={`/rooms/${room.id}`}>
                    <div className="relative h-56 overflow-hidden">
                      <ImageWithFallback
                        src={room.image}
                        alt={room.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                      />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleSaveRoom(room.id);
                        }}
                        className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition"
                      >
                        <Heart className={`w-5 h-5 ${savedRoomIds.includes(room.id) ? "text-red-500 fill-current" : "text-gray-600"}`} />
                      </button>
                      <div className="absolute top-4 left-4 bg-[#10B981] text-white px-3 py-1 rounded-full text-sm">
                        Available
                      </div>
                    </div>
                  </Link>
                  <div className="p-5">
                    <Link to={`/rooms/${room.id}`}>
                      <h3 className="font-semibold text-lg text-gray-900 mb-2 hover:text-[#2563EB]">
                        {room.title}
                      </h3>
                    </Link>
                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                      <span className="text-sm">{room.location}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {room.amenities.slice(0, 3).map((amenity) => (
                        <span key={amenity} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                          {amenity}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center text-[#2563EB]">
                        <IndianRupee className="w-5 h-5" />
                        <span className="font-semibold text-xl">{room.price.toLocaleString()}</span>
                        <span className="text-gray-500 text-sm ml-1">/month</span>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                        {room.bhk}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button 
                variant="outline" 
                className="rounded-xl" 
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button 
                className={`rounded-xl ${currentPage === 1 ? "bg-[#2563EB] hover:bg-[#1d4ed8]" : "variant-outline"}`}
                onClick={() => handlePageClick(1)}
              >
                1
              </Button>
              <Button 
                className={`rounded-xl ${currentPage === 2 ? "bg-[#2563EB] hover:bg-[#1d4ed8]" : "variant-outline"}`}
                onClick={() => handlePageClick(2)}
              >
                2
              </Button>
              <Button 
                className={`rounded-xl ${currentPage === 3 ? "bg-[#2563EB] hover:bg-[#1d4ed8]" : "variant-outline"}`}
                onClick={() => handlePageClick(3)}
              >
                3
              </Button>
              <Button 
                variant="outline" 
                className="rounded-xl"
                onClick={handleNextPage}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
