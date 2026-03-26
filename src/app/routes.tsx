import { createBrowserRouter } from "react-router";
import { LandingPage } from "./components/LandingPage";
import { LoginSignup } from "./components/LoginSignup";
import { TenantDashboard } from "./components/TenantDashboard";
import { OwnerDashboard } from "./components/OwnerDashboard";
import { RoomListing } from "./components/RoomListing";
import { RoomDetails } from "./components/RoomDetails";
import { RoommateMatching } from "./components/RoommateMatching";
import { PaymentTracking } from "./components/PaymentTracking";
import { MaintenanceRequest } from "./components/MaintenanceRequest";
import { SavedRooms } from "./components/SavedRooms";
import { AddRoom } from "./components/AddRoom";
import { EditRoom } from "./components/EditRoom";
import { ManageListings } from "./components/ManageListings";
import { OwnerTenants } from "./components/OwnerTenants";
import { ProfilePage } from "./components/ProfilePage";
import { ChatWindow } from "./components/ChatWindow";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/login",
    Component: LoginSignup,
  },
  {
    path: "/tenant/dashboard",
    Component: TenantDashboard,
  },
  {
    path: "/owner/dashboard",
    Component: OwnerDashboard,
  },
  {
    path: "/rooms",
    Component: RoomListing,
  },
  {
    path: "/rooms/:id",
    Component: RoomDetails,
  },
  {
    path: "/roommates",
    Component: RoommateMatching,
  },
  {
    path: "/payments",
    Component: PaymentTracking,
  },
  {
    path: "/maintenance",
    Component: MaintenanceRequest,
  },
  {
    path: "/saved-rooms",
    Component: SavedRooms,
  },
  {
    path: "/owner/add-room",
    Component: AddRoom,
  },
  {
    path: "/owner/edit-room/:roomId",
    Component: EditRoom,
  },
  {
    path: "/owner/listings",
    Component: ManageListings,
  },
  {
    path: "/owner/tenants",
    Component: OwnerTenants,
  },
  {
    path: "/profile",
    Component: ProfilePage,
  },
  {
    path: "/chat",
    Component: ChatWindow,
  },
  {
    path: "/chat/:userId",
    Component: ChatWindow,
  },
]);
