import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { Home, Upload, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { createRoom } from "../lib/api";

const ROOM_DRAFT_KEY = "roomies_add_room_draft";

export function AddRoom() {
  const [roomNumber, setRoomNumber] = useState("");
  const [rentAmount, setRentAmount] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [bhk, setBhk] = useState("");
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem(ROOM_DRAFT_KEY);
    if (!raw) return;

    try {
      const draft = JSON.parse(raw) as {
        roomNumber?: string;
        rentAmount?: string;
        propertyType?: string;
        bhk?: string;
        city?: string;
        locality?: string;
        address?: string;
        description?: string;
      };

      setRoomNumber(draft.roomNumber || "");
      setRentAmount(draft.rentAmount || "");
      setPropertyType(draft.propertyType || "");
      setBhk(draft.bhk || "");
      setCity(draft.city || "");
      setLocality(draft.locality || "");
      setAddress(draft.address || "");
      setDescription(draft.description || "");
    } catch {
      // Ignore malformed draft data.
    }
  }, []);

  const handleSaveDraft = () => {
    setError("");
    localStorage.setItem(
      ROOM_DRAFT_KEY,
      JSON.stringify({
        roomNumber,
        rentAmount,
        propertyType,
        bhk,
        city,
        locality,
        address,
        description,
        // Note: File objects can't be stored in localStorage
        // uploadedImages will need to be re-uploaded after loading draft
      })
    );
    setSuccess("Draft saved successfully.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic validation
    if (!roomNumber.trim()) {
      setError("Please enter a room number or title.");
      return;
    }

    const rent = Number(rentAmount);
    if (!rentAmount || Number.isNaN(rent) || rent <= 0) {
      setError("Please enter a valid rent amount greater than zero.");
      return;
    }

    if (!city) {
      setError("Please select a city.");
      return;
    }

    if (!locality.trim()) {
      setError("Please enter a locality/area.");
      return;
    }

    if (uploadedImages.length < 3) {
      setError("Please upload at least 3 property images.");
      return;
    }

    // Backend expects room_number up to 10 chars.
    const fallbackBase = `${city}${locality}`.replace(/\s+/g, "").toUpperCase();
    const normalizedRoomNumber = (roomNumber || fallbackBase || `ROOM${Date.now()}`)
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, 10);

    setIsSubmitting(true);
    try {
      // Convert images to base64 and store in localStorage for display
      const imageDataUrls: string[] = [];
      for (const file of uploadedImages) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
        imageDataUrls.push(dataUrl);
      }

      const roomData = {
        room_number: normalizedRoomNumber,
        rent_amount: rent,
        property_type: propertyType,
        bhk: bhk,
        city: city,
        locality: locality,
        address: address,
        description: description,
      };

      // Create room on backend
      const response = await createRoom(roomData);
      const createdRoomId = response?.data?.room_id || response?.data?.id;

      // Store images in localStorage indexed by room number (for display purposes)
      if (imageDataUrls.length > 0) {
        const roomImagesKey = `room_images_${normalizedRoomNumber}`;
        localStorage.setItem(
          roomImagesKey,
          JSON.stringify({
            images: imageDataUrls,
            timestamp: new Date().toISOString(),
          })
        );
      }

      localStorage.removeItem(ROOM_DRAFT_KEY);
      setSuccess("Room created successfully with images!");
      setTimeout(() => navigate("/owner/listings"), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create room.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles = Array.from(files).filter((file) => {
      const validTypes = ["image/png", "image/jpeg"];
      const maxSize = 10 * 1024 * 1024; // 10MB

      if (!validTypes.includes(file.type)) {
        setError(`Invalid file type: ${file.name}. Only PNG and JPG allowed.`);
        return false;
      }
      if (file.size > maxSize) {
        setError(`File too large: ${file.name}. Maximum 10MB allowed.`);
        return false;
      }
      return true;
    });

    setUploadedImages((prev) => [...prev, ...newFiles].slice(0, 10)); // Limit to 10 images
  };

  const handleSelectFilesClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = "#2563EB";
    e.currentTarget.style.backgroundColor = "#EFF6FF";
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = "#D1D5DB";
    e.currentTarget.style.backgroundColor = "transparent";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = "#D1D5DB";
    e.currentTarget.style.backgroundColor = "transparent";
    handleFileSelect(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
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
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Room</h1>
          <p className="text-gray-600">Fill in the details to list your property</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-8 space-y-8">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          )}
          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>
          )}

          {/* Basic Information */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="title">Property Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., 101A"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="type">Property Type</Label>
                <Select value={propertyType || undefined} onValueChange={setPropertyType}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Room</SelectItem>
                    <SelectItem value="shared">Shared Room</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="studio">Studio</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="bhk">BHK Configuration</Label>
                <Select value={bhk || undefined} onValueChange={setBhk}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select BHK" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1rk">1RK</SelectItem>
                    <SelectItem value="1bhk">1BHK</SelectItem>
                    <SelectItem value="2bhk">2BHK</SelectItem>
                    <SelectItem value="3bhk">3BHK</SelectItem>
                    <SelectItem value="3bhk-plus">3BHK+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="rent">Monthly Rent (₹)</Label>
                <Input
                  id="rent"
                  type="number"
                  placeholder="e.g., 25000"
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="deposit">Security Deposit (₹)</Label>
                <Input
                  id="deposit"
                  type="number"
                  placeholder="e.g., 50000"
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="area">Built-up Area (sq ft)</Label>
                <Input
                  id="area"
                  type="number"
                  placeholder="e.g., 1200"
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="furnished">Furnishing Status</Label>
                <Select>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unfurnished">Unfurnished</SelectItem>
                    <SelectItem value="semi-furnished">Semi-Furnished</SelectItem>
                    <SelectItem value="fully-furnished">Fully Furnished</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Location Details */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Location Details</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="city">City</Label>
                <Select value={city || undefined} onValueChange={setCity}>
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
                    <SelectItem value="chennai">Chennai</SelectItem>
                    <SelectItem value="kerala">Kerala</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="locality">Locality/Area</Label>
                <Input
                  id="locality"
                  placeholder="e.g., Andheri West"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="address">Full Address</Label>
                <Textarea
                  id="address"
                  placeholder="Enter complete address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="rounded-xl"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Property Description */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Property Description</h2>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your property, nearby amenities, and any other relevant information"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl"
                rows={6}
              />
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Amenities</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {["WiFi", "AC", "Parking", "Gym", "Swimming Pool", "Security", "Lift", "Power Backup", "Water Supply", "Balcony", "Furnished", "Pets Allowed"].map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 p-3 border border-gray-200 rounded-xl hover:border-[#2563EB] hover:bg-blue-50 transition cursor-pointer">
                  <Checkbox className="rounded" />
                  <span className="text-sm text-gray-700">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Property Photos</h2>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#2563EB] transition cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
              />
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Property Images</h3>
              <p className="text-sm text-gray-600 mb-4">Drag and drop or click to browse</p>
              <p className="text-xs text-gray-500">PNG, JPG up to 10MB each. Upload at least 3 images.</p>
              <Button type="button" variant="outline" className="mt-4 rounded-xl" onClick={handleSelectFilesClick}>
                <Plus className="w-4 h-4 mr-2" />
                Select Files
              </Button>
            </div>

            {/* Image Preview */}
            {uploadedImages.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-gray-700 mb-4">
                  {uploadedImages.length} image(s) selected
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  {uploadedImages.map((file, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-gray-600 mt-2 truncate">{file.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Availability */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Availability</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="available-from">Available From</Label>
                <Input
                  id="available-from"
                  type="date"
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="preferred-tenant">Preferred Tenant</Label>
                <Select>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select preference" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="family">Family</SelectItem>
                    <SelectItem value="bachelor-male">Bachelor (Male)</SelectItem>
                    <SelectItem value="bachelor-female">Bachelor (Female)</SelectItem>
                    <SelectItem value="students">Students</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <Button type="submit" disabled={isSubmitting} className="flex-1 bg-[#10B981] hover:bg-[#059669] rounded-xl py-6 text-lg">
              {isSubmitting ? "Publishing..." : "Publish Listing"}
            </Button>
            <Button type="button" onClick={handleSaveDraft} variant="outline" className="px-8 rounded-xl text-lg">
              Save as Draft
            </Button>
            <Link to="/owner/dashboard">
              <Button type="button" variant="outline" className="px-8 rounded-xl text-lg">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
