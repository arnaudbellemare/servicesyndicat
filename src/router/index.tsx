import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../pages/LoginPage";
import { ConsultationPage } from "../pages/ConsultationPage";
import { GrievancesPage } from "../pages/GrievancesPage";
import { GrievanceDetailPage } from "../pages/GrievanceDetailPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { DuesPage } from "../pages/DuesPage";
import { NegotiationsPage } from "../pages/NegotiationsPage";
import { TrackingHubPage } from "../pages/TrackingHubPage";
import { TrackingCategoryPage } from "../pages/TrackingCategoryPage";
import { ResourcesPage } from "../pages/ResourcesPage";
import { AssembliesPage } from "../pages/AssembliesPage";
import { AdvancedPage } from "../pages/AdvancedPage";

// Roles that can access the user portal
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
      { path: "consultation", element: <ConsultationPage /> },
      { path: "plaintes", element: <GrievancesPage /> },
      { path: "plaintes/:grievanceId", element: <GrievanceDetailPage /> },
      { path: "cotisations", element: <DuesPage /> },
      { path: "negociations", element: <NegotiationsPage /> },
      { path: "assemblees", element: <AssembliesPage /> },
      { path: "ressources", element: <ResourcesPage /> },
      { path: "suivi", element: <TrackingHubPage /> },
      { path: "suivi/:categoryId", element: <TrackingCategoryPage /> },
      { path: "avance", element: <AdvancedPage /> },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);
