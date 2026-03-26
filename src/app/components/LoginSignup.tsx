import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Home, User, Building2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { login, signup } from "../lib/api";
import { setAuthSession } from "../lib/auth";

export function LoginSignup() {
  const [selectedRole, setSelectedRole] = useState<"tenant" | "owner" | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const navigate = useNavigate();

  const goToDashboard = (role?: string | null) => {
    if (role === "tenant") {
      navigate("/tenant/dashboard");
      return;
    }

    navigate("/owner/dashboard");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await login(loginEmail, loginPassword);
      const user = response.data.user;
      const token = response.data.token;
      setAuthSession(token, user);
      goToDashboard(user?.user_type || selectedRole);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRole) {
      setErrorMessage("Please select tenant or owner.");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const name = `${signupFirstName} ${signupLastName}`.trim();
      const payload = {
        name,
        email: signupEmail,
        password: signupPassword,
        contact_no: signupPhone,
        user_type: selectedRole === "owner" ? "landlord" : "tenant",
      } as const;

      const response = await signup(payload);
      const user = response.data.user;
      const token = response.data.token;

      setAuthSession(token, user);
      goToDashboard(user?.user_type || selectedRole);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-6" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Back to Home */}
      <Link to="/" className="absolute top-6 left-6">
        <Button variant="outline" className="rounded-xl">
          <Home className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
      </Link>

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="grid md:grid-cols-2">
          {/* Left Side - Branding */}
          <div className="bg-gradient-to-br from-[#2563EB] to-[#1e40af] p-12 text-white flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-8">
              <Home className="w-12 h-12" />
              <span className="text-4xl font-bold">RoomMate</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Welcome Back!</h2>
            <p className="text-blue-100 text-lg mb-8">
              Sign in to access your dashboard and manage your rooms or find your perfect living space.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <Home className="w-5 h-5" />
                </div>
                <span>Verified listings</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <span>Smart roommate matching</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <span>Easy property management</span>
              </div>
            </div>
          </div>

          {/* Right Side - Forms */}
          <div className="p-12">
            <Tabs defaultValue="login" className="w-full">
              {errorMessage && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="login" className="rounded-xl">Login</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-xl">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Form */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Login to your account</h3>
                    <p className="text-gray-600">Enter your credentials to continue</p>
                  </div>

                  {/* Role Selection */}
                  <div className="space-y-3">
                    <Label>Select your role</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedRole("tenant")}
                        className={`p-4 border-2 rounded-xl transition ${
                          selectedRole === "tenant"
                            ? "border-[#2563EB] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <User className={`w-8 h-8 mx-auto mb-2 ${
                          selectedRole === "tenant" ? "text-[#2563EB]" : "text-gray-400"
                        }`} />
                        <div className="text-center font-semibold">Tenant</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRole("owner")}
                        className={`p-4 border-2 rounded-xl transition ${
                          selectedRole === "owner"
                            ? "border-[#2563EB] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <Building2 className={`w-8 h-8 mx-auto mb-2 ${
                          selectedRole === "owner" ? "text-[#2563EB]" : "text-gray-400"
                        }`} />
                        <div className="text-center font-semibold">Owner</div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your.email@example.com"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="rounded" />
                      Remember me
                    </label>
                    <a href="#" className="text-sm text-[#2563EB] hover:underline">
                      Forgot password?
                    </a>
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedRole || isLoading}
                    className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl py-6"
                  >
                    {isLoading ? "Logging in..." : "Login"}
                  </Button>
                </form>
              </TabsContent>

              {/* Signup Form */}
              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Create an account</h3>
                    <p className="text-gray-600">Get started with RoomMate today</p>
                  </div>

                  {/* Role Selection */}
                  <div className="space-y-3">
                    <Label>I am a</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedRole("tenant")}
                        className={`p-4 border-2 rounded-xl transition ${
                          selectedRole === "tenant"
                            ? "border-[#2563EB] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <User className={`w-8 h-8 mx-auto mb-2 ${
                          selectedRole === "tenant" ? "text-[#2563EB]" : "text-gray-400"
                        }`} />
                        <div className="text-center font-semibold">Tenant</div>
                        <div className="text-xs text-gray-500 mt-1">Looking for rooms</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRole("owner")}
                        className={`p-4 border-2 rounded-xl transition ${
                          selectedRole === "owner"
                            ? "border-[#2563EB] bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <Building2 className={`w-8 h-8 mx-auto mb-2 ${
                          selectedRole === "owner" ? "text-[#2563EB]" : "text-gray-400"
                        }`} />
                        <div className="text-center font-semibold">Owner</div>
                        <div className="text-xs text-gray-500 mt-1">Renting out rooms</div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-firstname">First Name</Label>
                      <Input
                        id="signup-firstname"
                        placeholder="John"
                        required
                        value={signupFirstName}
                        onChange={(e) => setSignupFirstName(e.target.value)}
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-lastname">Last Name</Label>
                      <Input
                        id="signup-lastname"
                        placeholder="Doe"
                        required
                        value={signupLastName}
                        onChange={(e) => setSignupLastName(e.target.value)}
                        className="rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your.email@example.com"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-phone">Phone Number</Label>
                    <Input
                      id="signup-phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      required
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a strong password"
                      required
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="rounded mt-1" required />
                    <span className="text-gray-600">
                      I agree to the{" "}
                      <a href="#" className="text-[#2563EB] hover:underline">
                        Terms & Conditions
                      </a>{" "}
                      and{" "}
                      <a href="#" className="text-[#2563EB] hover:underline">
                        Privacy Policy
                      </a>
                    </span>
                  </label>

                  <Button
                    type="submit"
                    disabled={!selectedRole || isLoading}
                    className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl py-6"
                  >
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
