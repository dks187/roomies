import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Home, Mail, Phone, MapPin, Edit, Shield, Bell, Lock, CreditCard } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Switch } from "./ui/switch";
import { getUserProfile, updateUserPassword, updateUserProfile } from "../lib/api";
import { getAuthUser, setAuthUser } from "../lib/auth";

export function ProfilePage() {
  const authUser = getAuthUser();
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<any>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [occupation, setOccupation] = useState("");
  const [moveInDate, setMoveInDate] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Preferences state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [marketingEmails, setMarketingEmails] = useState(true);
  const [autoPay, setAutoPay] = useState(false);

  const roleLabel = useMemo(() => {
    const role = profile?.user_type || authUser?.user_type;
    if (role === "landlord" || role === "owner") return "Owner Account";
    return "Tenant Account";
  }, [profile, authUser]);

  const dashboardPath = useMemo(() => {
    const role = profile?.user_type || authUser?.user_type;
    return role === "landlord" || role === "owner" ? "/owner/dashboard" : "/tenant/dashboard";
  }, [profile, authUser]);

  const loadProfile = async () => {
    setError("");
    setIsLoading(true);

    try {
      const response = await getUserProfile();
      const data = response.data;
      setProfile(data);

      const parts = (data.name || "").trim().split(" ");
      const first = parts.shift() || "";
      const last = parts.join(" ");

      setFirstName(first);
      setLastName(last);
      setOccupation(data.occupation || "");
      setMoveInDate(data.move_in_date || "");
      setEmail(data.email || "");
      setPhone(data.contact_no || "");
      setCity(data.city || "");
      setStreet(data.street || "");

      if (authUser) {
        setAuthUser({
          ...authUser,
          name: data.name,
          email: data.email,
          contact_no: data.contact_no,
          user_type: data.user_type || authUser.user_type,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await updateUserProfile({
        name: `${firstName} ${lastName}`.trim(),
        contact_no: phone,
        city,
        street,
        occupation,
        move_in_date: moveInDate || undefined,
      });
      await loadProfile();
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!currentPassword || !newPassword) {
      setError("Current and new password are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      await updateUserPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update password.");
    }
  };

  const handleEditPhoto = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        // In a real app, you would upload this to a server
        setMessage("Profile photo updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      }
    };
    input.click();
  };

  const handleSavePreferences = () => {
    setMessage("Preferences saved successfully!");
    // In a real app, you would send this to the backend
    // await updatePreferences({ emailNotifications, pushNotifications, marketingEmails, autoPay });
    setTimeout(() => setMessage(""), 3000);
  };

  const displayName = profile?.name || authUser?.name || "User";
  const initials = displayName.charAt(0).toUpperCase();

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
              <Link to={dashboardPath}>
                <Button variant="outline" className="rounded-xl">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
          <p className="text-gray-600">Manage your account information and preferences</p>
        </div>

        {isLoading && <div className="mb-4 text-sm text-gray-600">Loading profile...</div>}
        {message && <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}
        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-[#2563EB] to-[#1e40af] rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4">
                  {initials}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{displayName}</h3>
                <p className="text-sm text-gray-600">{roleLabel}</p>
                <div className="flex items-center justify-center gap-2 mt-3">
                  <Shield className="w-4 h-4 text-[#10B981]" />
                  <span className="text-sm text-[#10B981]">Verified</span>
                </div>
              </div>
              <Button onClick={handleEditPhoto} className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">
                <Edit className="w-4 h-4 mr-2" />
                Edit Photo
              </Button>
            </div>
          </div>

          {/* Profile Forms */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8">
                <TabsTrigger value="personal" className="rounded-xl">Personal</TabsTrigger>
                <TabsTrigger value="contact" className="rounded-xl">Contact</TabsTrigger>
                <TabsTrigger value="security" className="rounded-xl">Security</TabsTrigger>
                <TabsTrigger value="preferences" className="rounded-xl">Preferences</TabsTrigger>
              </TabsList>

              {/* Personal Information */}
              <TabsContent value="personal">
                <div className="bg-white rounded-xl shadow-sm p-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h2>
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="first-name">First Name</Label>
                        <Input
                          id="first-name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <Label htmlFor="last-name">Last Name</Label>
                        <Input
                          id="last-name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="occupation">Occupation</Label>
                      <Input
                        id="occupation"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="rounded-xl"
                      />
                    </div>

                    <div>
                      <Label htmlFor="move-in-date">Move-in Date</Label>
                      <Input
                        id="move-in-date"
                        type="date"
                        value={moveInDate || ""}
                        onChange={(e) => setMoveInDate(e.target.value)}
                        className="rounded-xl"
                      />
                    </div>

                    <Button type="submit" className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                      Save Changes
                    </Button>
                  </form>
                </div>
              </TabsContent>

              {/* Contact Information */}
              <TabsContent value="contact">
                <div className="bg-white rounded-xl shadow-sm p-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Contact Information</h2>
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          readOnly
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="city">City</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="street">Street / Locality</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <Input
                          id="street"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <Button type="submit" className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                      Save Changes
                    </Button>
                  </form>
                </div>
              </TabsContent>

              {/* Security Settings */}
              <TabsContent value="security">
                <div className="bg-white rounded-xl shadow-sm p-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Security Settings</h2>
                  <form onSubmit={handlePasswordUpdate} className="space-y-6">
                    <div>
                      <Label htmlFor="current-password">Current Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="current-password"
                          type="password"
                          placeholder="Enter current password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="new-password">New Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="new-password"
                          type="password"
                          placeholder="Enter new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="confirm-password"
                          type="password"
                          placeholder="Confirm new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="rounded-xl pl-10"
                        />
                      </div>
                    </div>

                    <Button type="submit" className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                      Update Password
                    </Button>

                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="font-semibold text-gray-900 mb-4">Two-Factor Authentication</h3>
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                          <div className="font-medium text-gray-900">Enable 2FA</div>
                          <div className="text-sm text-gray-600">Add an extra layer of security</div>
                        </div>
                        <Switch />
                      </div>
                    </div>
                  </form>
                </div>
              </TabsContent>

              {/* Preferences */}
              <TabsContent value="preferences">
                <div className="bg-white rounded-xl shadow-sm p-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Preferences & Notifications</h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Bell className="w-5 h-5" />
                        Email Notifications
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <div className="font-medium text-gray-900">New Room Listings</div>
                            <div className="text-sm text-gray-600">Get notified about new properties</div>
                          </div>
                          <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <div className="font-medium text-gray-900">Payment Reminders</div>
                            <div className="text-sm text-gray-600">Receive payment due reminders</div>
                          </div>
                          <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <div className="font-medium text-gray-900">Maintenance Updates</div>
                            <div className="text-sm text-gray-600">Updates on your requests</div>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Payment Preferences
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <div className="font-medium text-gray-900">Auto-pay Rent</div>
                            <div className="text-sm text-gray-600">Automatically pay monthly rent</div>
                          </div>
                          <Switch />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <div className="font-medium text-gray-900">Save Payment Methods</div>
                            <div className="text-sm text-gray-600">Store cards for quick payments</div>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      </div>
                    </div>

                    <Button onClick={handleSavePreferences} className="bg-[#10B981] hover:bg-[#059669] rounded-xl">
                      Save Preferences
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
