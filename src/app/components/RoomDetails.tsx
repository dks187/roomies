import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { Home, MapPin, IndianRupee, Calendar, User, Wifi, Car, Wind, Dumbbell, Shield, Heart, Share2, ChevronLeft, ChevronRight, Check, X as XIcon, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getRoomById, sendChatMessage } from "../lib/api";
import { getAuthUser } from "../lib/auth";

export function RoomDetails() {
  const { id } = useParams();
  const currentUser = getAuthUser();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [room, setRoom] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showScheduleVisit, setShowScheduleVisit] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [showContactOwner, setShowContactOwner] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [bookingDetails, setBookingDetails] = useState({ moveInDate: "", duration: "" });
  const [contactMessage, setContactMessage] = useState({ name: "", email: "", message: "" });
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactError, setContactError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchRoom = async () => {
      try {
        setLoading(true);
        const response = await getRoomById(id);
        setRoom(response.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load room details');
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[#2563EB]" />
          <p className="text-gray-600">Loading room details...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Room not found'}</p>
          <Link to="/rooms">
            <Button variant="outline" className="rounded-xl">Back to Listings</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Normalize room data to handle different API response structures
  const landlordProfile = room.landlords?.users || {};
  const landlordLocation = room.landlords || {};
  
  // Try to fetch stored images from localStorage (uploaded via AddRoom)
  let storedImages: string[] = [];
  try {
    const roomNumber = room.room_number || '';
    const imagesKey = `room_images_${roomNumber}`;
    const stored = localStorage.getItem(imagesKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      storedImages = Array.isArray(parsed.images) ? parsed.images : [];
    }
  } catch (e) {
    // Silently ignore localStorage errors
  }
  
  const normalizedRoom = {
    id: room.room_id || room.id || id,
    title: room.title || room.description || `Room ${room.room_number || 'Unknown'}`,
    location: `${landlordLocation.street || 'Street not provided'}, ${landlordLocation.city || 'City not provided'}`,
    price: room.rent_amount || room.price || 0,
    type: room.property_type || room.bhk || 'Room',
    available: room.available_from || 'Immediate',
    deposit: room.security_deposit || (room.rent_amount ? room.rent_amount * 2 : 0),
    description: room.description || 'A well-maintained room available for immediate occupancy.',
    images: storedImages.length > 0 
      ? storedImages 
      : (room.images && Array.isArray(room.images) && room.images.length > 0 
        ? room.images 
        : [
          "https://images.unsplash.com/photo-1663756915301-2ba688e078cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvciUyMGxpdmluZyUyMHJvb218ZW58MXx8fHwxNzczODM3NjMxfDA&ixlib=rb-4.1.0&q=80&w=1080"
        ]),
    amenities: [
      { name: "High-Speed WiFi", icon: Wifi, available: true },
      { name: "Covered Parking", icon: Car, available: true },
      { name: "Air Conditioning", icon: Wind, available: true },
      { name: "Gym Access", icon: Dumbbell, available: false },
      { name: "24/7 Security", icon: Shield, available: true },
    ],
    details: {
      area: room.area || room.built_up_area || 'Not specified',
      furnished: room.furnished || 'Not specified',
      floor: room.floor || 'Not specified',
      facing: room.facing || 'Not specified',
      ageOfProperty: room.age_of_property || room.property_age || 'Not specified',
    },
    owner: {
      name: landlordProfile.name || 'Room Owner',
      phone: landlordProfile.phone || '+91 XXXXXXXXXX',
      verified: true,
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % normalizedRoom.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + normalizedRoom.images.length) % normalizedRoom.images.length);
  };

  const handleScheduleVisit = () => {
    if (!scheduleDate || !scheduleTime) {
      alert("Please select a date and time for the visit");
      return;
    }
    alert(`Visit scheduled for ${scheduleDate} at ${scheduleTime}. Owner will confirm shortly.`);
    setShowScheduleVisit(false);
    setScheduleDate("");
    setScheduleTime("");
  };

  const handleBookNow = () => {
    if (!bookingDetails.moveInDate || !bookingDetails.duration) {
      alert("Please fill in all booking details");
      return;
    }
    alert(`Booking request submitted for move-in on ${bookingDetails.moveInDate}. Owner will review shortly.`);
    setShowBooking(false);
    setBookingDetails({ moveInDate: "", duration: "" });
  };

  const handleContactOwner = async () => {
    setContactError("");
    
    if (!currentUser) {
      setContactError("Please login first to contact the owner");
      return;
    }

    if (!contactMessage.name || !contactMessage.email || !contactMessage.message) {
      setContactError("Please fill in all fields to contact the owner");
      return;
    }

    setIsSendingContact(true);

    try {
      // Get landlord user ID if available
      const landlordId = room.landlords?.user_id;
      if (!landlordId) {
        throw new Error("Unable to reach the owner at this time");
      }

      // Send message via chat API
      await sendChatMessage({
        receiver_id: landlordId,
        msg_content: `${contactMessage.message}\n\n---\nFrom: ${contactMessage.name} (${contactMessage.email})`,
      });

      alert(`Message sent to ${room.landlords?.users?.name || 'the owner'}! They will reply to ${contactMessage.email} shortly.`);
      setShowContactOwner(false);
      setContactMessage({ name: "", email: "", message: "" });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to send message. Please try again.";
      setContactError(errorMsg);
      console.error("Contact error:", err);
    } finally {
      setIsSendingContact(false);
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
              <Link to="/rooms">
                <Button variant="outline" className="rounded-xl">Back to Listings</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="relative h-96 bg-gray-200">
                <ImageWithFallback
                  src={normalizedRoom.images[currentImageIndex]}
                  alt={normalizedRoom.title}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-900" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                >
                  <ChevronRight className="w-6 h-6 text-gray-900" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {normalizedRoom.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition ${
                        index === currentImageIndex ? "bg-white w-6" : "bg-white bg-opacity-50"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 p-4">
                {normalizedRoom.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`h-20 rounded-lg overflow-hidden border-2 transition ${
                      index === currentImageIndex ? "border-[#2563EB]" : "border-transparent"
                    }`}
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`View ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{normalizedRoom.title}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{normalizedRoom.location}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsSaved(!isSaved)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition ${
                      isSaved
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${isSaved ? "fill-current" : ""}`} />
                  </button>
                  <button className="w-12 h-12 bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center hover:bg-gray-200 transition">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 py-4 border-y border-gray-200">
                <div className="flex items-center text-[#2563EB]">
                  <IndianRupee className="w-7 h-7" />
                  <span className="text-3xl font-bold">{normalizedRoom.price.toLocaleString()}</span>
                  <span className="text-gray-500 ml-2">/month</span>
                </div>
                <div className="h-8 w-px bg-gray-300" />
                <div>
                  <div className="text-sm text-gray-600">Security Deposit</div>
                  <div className="flex items-center text-gray-900 font-semibold">
                    <IndianRupee className="w-4 h-4" />
                    <span>{normalizedRoom.deposit.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 py-6">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900">{normalizedRoom.details.area}</div>
                  <div className="text-sm text-gray-600">Built-up Area</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900">{normalizedRoom.type}</div>
                  <div className="text-sm text-gray-600">Property Type</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-[#10B981]">{normalizedRoom.available}</div>
                  <div className="text-sm text-gray-600">Available From</div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 leading-relaxed">{normalizedRoom.description}</p>
              </div>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Amenities & Features</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {normalizedRoom.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 ${
                      amenity.available
                        ? "border-green-200 bg-green-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        amenity.available ? "bg-green-100" : "bg-gray-200"
                      }`}
                    >
                      <amenity.icon
                        className={`w-5 h-5 ${
                          amenity.available ? "text-green-600" : "text-gray-400"
                        }`}
                      />
                    </div>
                    <span
                      className={`font-medium ${
                        amenity.available ? "text-gray-900" : "text-gray-500"
                      }`}
                    >
                      {amenity.name}
                    </span>
                    {amenity.available ? (
                      <Check className="w-5 h-5 text-green-600 ml-auto" />
                    ) : (
                      <XIcon className="w-5 h-5 text-gray-400 ml-auto" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Property Details</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {Object.entries(normalizedRoom.details).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
                    <span className="font-semibold text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              {/* Owner Info */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#2563EB] to-[#1e40af] rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {normalizedRoom.owner.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 flex items-center gap-2">
                      {normalizedRoom.owner.name}
                      {normalizedRoom.owner.verified && (
                        <div className="w-5 h-5 bg-[#10B981] rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">Property Owner</div>
                  </div>
                </div>
                <a
                  href={`tel:${normalizedRoom.owner.phone}`}
                  className="text-[#2563EB] hover:underline font-medium"
                >
                  {normalizedRoom.owner.phone}
                </a>
              </div>

              {/* Booking Actions */}
              <div className="space-y-3 mb-6">
                <Button 
                  onClick={() => setShowScheduleVisit(true)}
                  className="w-full bg-[#10B981] hover:bg-[#059669] rounded-xl py-6 text-lg"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Visit
                </Button>
                <Button 
                  onClick={() => setShowBooking(true)}
                  className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl py-6 text-lg"
                >
                  Book Now
                </Button>
                <Button 
                  onClick={() => setShowContactOwner(true)}
                  variant="outline" 
                  className="w-full rounded-xl py-6 text-lg"
                >
                  <User className="w-5 h-5 mr-2" />
                  Contact Owner
                </Button>
              </div>

              {/* Additional Info */}
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#10B981]" />
                  <span>Verified property listing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span>Instant booking available</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span>No hidden charges</span>
                </div>
              </div>

              {/* Help */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600 text-center">
                  Need help? Contact our support team
                </div>
                <Button variant="outline" className="w-full mt-3 rounded-xl">
                  Get Help
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Visit Modal */}
      <Dialog open={showScheduleVisit} onOpenChange={setShowScheduleVisit}>
        <DialogContent className="sm:max-w-[425px] rounded-xl">
          <DialogHeader>
            <DialogTitle>Schedule a Visit</DialogTitle>
            <DialogDescription>
              Choose a date and time to visit {normalizedRoom.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="visit-date">Preferred Date</Label>
              <Input
                id="visit-date"
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="mt-1 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="visit-time">Preferred Time</Label>
              <Input
                id="visit-time"
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="mt-1 rounded-lg"
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleScheduleVisit}
                className="flex-1 bg-[#10B981] hover:bg-[#059669] rounded-lg"
              >
                Confirm Visit
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowScheduleVisit(false)}
                className="flex-1 rounded-lg"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Book Now Modal */}
      <Dialog open={showBooking} onOpenChange={setShowBooking}>
        <DialogContent className="sm:max-w-[425px] rounded-xl">
          <DialogHeader>
            <DialogTitle>Book this Room</DialogTitle>
            <DialogDescription>
              Complete your booking for ₹{normalizedRoom.price.toLocaleString()}/month
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="move-in-date">Move-in Date</Label>
              <Input
                id="move-in-date"
                type="date"
                value={bookingDetails.moveInDate}
                onChange={(e) => setBookingDetails({ ...bookingDetails, moveInDate: e.target.value })}
                className="mt-1 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="booking-duration">Duration (months)</Label>
              <Input
                id="booking-duration"
                type="number"
                placeholder="e.g., 12"
                value={bookingDetails.duration}
                onChange={(e) => setBookingDetails({ ...bookingDetails, duration: e.target.value })}
                className="mt-1 rounded-lg"
              />
            </div>
            <div className="bg-blue-50 p-3 rounded-lg text-sm text-gray-700">
              <p className="font-medium mb-2">Booking Summary:</p>
              <p>Monthly Rent: ₹{normalizedRoom.price.toLocaleString()}</p>
              <p>Security Deposit: ₹{normalizedRoom.deposit.toLocaleString()}</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleBookNow}
                className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8] rounded-lg"
              >
                Confirm Booking
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowBooking(false)}
                className="flex-1 rounded-lg"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Owner Modal */}
      <Dialog open={showContactOwner} onOpenChange={setShowContactOwner}>
        <DialogContent className="sm:max-w-[425px] rounded-xl">
          <DialogHeader>
            <DialogTitle>Contact Owner</DialogTitle>
            <DialogDescription>
              Send a message to {normalizedRoom.owner.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="contact-name">Your Name</Label>
              <Input
                id="contact-name"
                placeholder="Enter your full name"
                value={contactMessage.name}
                onChange={(e) => setContactMessage({ ...contactMessage, name: e.target.value })}
                className="mt-1 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="contact-email">Your Email</Label>
              <Input
                id="contact-email"
                type="email"
                placeholder="your.email@example.com"
                value={contactMessage.email}
                onChange={(e) => setContactMessage({ ...contactMessage, email: e.target.value })}
                className="mt-1 rounded-lg"
              />
            </div>
            <div>
              <Label htmlFor="contact-message">Message</Label>
              <textarea
                id="contact-message"
                placeholder="Say something about your interest in this room..."
                value={contactMessage.message}
                onChange={(e) => setContactMessage({ ...contactMessage, message: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                rows={4}
              />
            </div>

            {contactError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {contactError}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleContactOwner}
                disabled={isSendingContact}
                className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8] rounded-lg"
              >
                {isSendingContact ? "Sending..." : "Send Message"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowContactOwner(false);
                  setContactError("");
                }}
                className="flex-1 rounded-lg"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
