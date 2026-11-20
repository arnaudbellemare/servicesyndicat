import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../pages/LoginPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { MyBuildingPage } from "../pages/MyBuildingPage";
import { MyUnitPage } from "../pages/MyUnitPage";
import { RequestsPage } from "../pages/RequestsPage";
import { RequestDetailPage } from "../pages/RequestDetailPage";
import { CondoFeesPage } from "../pages/CondoFeesPage";
import { MeetingsPage } from "../pages/MeetingsPage";
import { AnnouncementsPage } from "../pages/AnnouncementsPage";
import { DocumentsPage } from "../pages/DocumentsPage";

// Roles that can access the co-owner portal
const USER_ROLES = ["admin", "board_member", "co_owner", "tenant"] as const;

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute requiredRoles={[...USER_ROLES]}>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "mon-immeuble", element: <MyBuildingPage /> },
      { path: "mon-unite", element: <MyUnitPage /> },
      { path: "demandes", element: <RequestsPage /> },
      { path: "demandes/:requestId", element: <RequestDetailPage /> },
      { path: "charges", element: <CondoFeesPage /> },
      { path: "assemblees", element: <MeetingsPage /> },
      { path: "annonces", element: <AnnouncementsPage /> },
      { path: "documents", element: <DocumentsPage /> },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);
