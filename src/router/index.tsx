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
import { CondoFeesPage } from "../pages/CondoFeesPage";
import { CondoFeeDetailPage } from "../pages/CondoFeeDetailPage";
import { UnitChargeDetailPage } from "../pages/UnitChargeDetailPage";
import { PreAuthorizedPaymentPage } from "../pages/PreAuthorizedPaymentPage";
import { RequestDetailPage } from "../pages/RequestDetailPage";
import { MeetingDetailPage } from "../pages/MeetingDetailPage";
import { AnnouncementDetailPage } from "../pages/AnnouncementDetailPage";
import { DocumentDetailPage } from "../pages/DocumentDetailPage";
import { WorkOrderDetailPage } from "../pages/WorkOrderDetailPage";
import { WorkOrdersPage } from "../pages/WorkOrdersPage";
import { MonLocatairePage } from "../pages/MonLocatairePage";
import { BoardRoute } from "../components/BoardRoute";
import { BoardTechnicalTodosPage } from "../pages/board/BoardTechnicalTodosPage";
import { BoardContingencyStudyPage } from "../pages/board/BoardContingencyStudyPage";
import { BoardInvoicesPage } from "../pages/board/BoardInvoicesPage";
import { BoardMeetingsPage } from "../pages/board/BoardMeetingsPage";
import { BoardDamageApprovalsPage } from "../pages/board/BoardDamageApprovalsPage";
import { UnionOnlyRoute } from "../components/UnionOnlyRoute";
import { FaqPage } from "../pages/FaqPage";
import { ProtocolsPage } from "../pages/ProtocolsPage";
import { BudgetPage } from "../pages/BudgetPage";
import { DocumentsHubPage } from "../pages/DocumentsHubPage";
import { FindAProPage } from "../pages/FindAProPage";
import { PerksPage } from "../pages/PerksPage";
import { ProfilePage } from "../pages/ProfilePage";
import { ForumPage } from "../pages/ForumPage";
import { RequestsHubPage } from "../pages/RequestsHubPage";
import { AcceptInvitePage } from "../pages/AcceptInvitePage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { StartPage } from "../pages/StartPage";
import {
  LegalPrivacyPage,
  LegalTermsPage,
  SupportPage,
} from "../pages/LegalTrustPages";
import { NotificationCenter } from "../components/NotificationCenter";
import { USER_PORTAL_ROLES } from "../lib/constants";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/start",
    element: <StartPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/accept-invite",
    element: <AcceptInvitePage />,
  },
  {
    path: "/legal/confidentialite",
    element: <LegalPrivacyPage />,
  },
  {
    path: "/legal/conditions",
    element: <LegalTermsPage />,
  },
  {
    path: "/support",
    element: <SupportPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute requiredRoles={[...USER_PORTAL_ROLES]}>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "profil", element: <ProfilePage /> },
      {
        path: "consultation",
        element: (
          <UnionOnlyRoute>
            <ConsultationPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "plaintes",
        element: (
          <UnionOnlyRoute>
            <GrievancesPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "plaintes/:grievanceId",
        element: (
          <UnionOnlyRoute>
            <GrievanceDetailPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "cotisations",
        element: (
          <UnionOnlyRoute>
            <DuesPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "negociations",
        element: (
          <UnionOnlyRoute>
            <NegotiationsPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "assemblees",
        element: (
          <UnionOnlyRoute>
            <AssembliesPage />
          </UnionOnlyRoute>
        )
      },
      { path: "fees", element: <CondoFeesPage /> },
      { path: "fees/charges/:chargeId", element: <UnitChargeDetailPage /> },
      { path: "fees/paiement-preautorise", element: <PreAuthorizedPaymentPage /> },
      { path: "fees/:feeId", element: <CondoFeeDetailPage /> },
      { path: "locataire", element: <MonLocatairePage /> },
      { path: "notifications", element: <NotificationCenter /> },
      { path: "requests", element: <RequestsHubPage /> },
      { path: "requests/:requestId", element: <RequestDetailPage /> },
      { path: "faq", element: <FaqPage /> },
      { path: "protocols", element: <ProtocolsPage /> },
      { path: "budget", element: <BudgetPage /> },
      { path: "documents", element: <DocumentsHubPage /> },
      { path: "find-pro", element: <FindAProPage /> },
      { path: "perks", element: <PerksPage /> },
      { path: "forum", element: <ForumPage /> },
      { path: "meetings/:meetingId", element: <MeetingDetailPage /> },
      { path: "announcements/:announcementId", element: <AnnouncementDetailPage /> },
      { path: "documents/:documentId", element: <DocumentDetailPage /> },
      { path: "work-orders", element: <WorkOrdersPage /> },
      { path: "work-orders/:workOrderId", element: <WorkOrderDetailPage /> },
      {
        path: "ressources",
        element: <ResourcesPage />
      },
      {
        path: "suivi",
        element: (
          <UnionOnlyRoute>
            <TrackingHubPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "suivi/:categoryId",
        element: (
          <UnionOnlyRoute>
            <TrackingCategoryPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "avance",
        element: (
          <UnionOnlyRoute>
            <AdvancedPage />
          </UnionOnlyRoute>
        )
      },
      {
        path: "conseil/taches-techniques",
        element: (
          <BoardRoute>
            <BoardTechnicalTodosPage />
          </BoardRoute>
        )
      },
      {
        path: "conseil/etude-fonds",
        element: (
          <BoardRoute>
            <BoardContingencyStudyPage />
          </BoardRoute>
        )
      },
      {
        path: "conseil/factures",
        element: (
          <BoardRoute>
            <BoardInvoicesPage />
          </BoardRoute>
        )
      },
      {
        path: "conseil/reunions",
        element: (
          <BoardRoute>
            <BoardMeetingsPage />
          </BoardRoute>
        )
      },
      {
        path: "conseil/approbations-sinistres",
        element: (
          <BoardRoute>
            <BoardDamageApprovalsPage />
          </BoardRoute>
        )
      },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);
