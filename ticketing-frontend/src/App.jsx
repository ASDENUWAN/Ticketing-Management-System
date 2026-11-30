import { Navigate, Route, Routes } from "react-router";

import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import PermissionRoute from "./components/PermissionRoute";

import DashboardLayout from "./layouts/DashboardLayout";

import LoginPage from "./features/auth/LoginPage";
import DashboardPage from "./features/dashboard/DashboardPage";

import UsersPage from "./features/users/UsersPage";
import RolesPage from "./features/roles/RolesPage";
import PermissionsPage from "./features/permissions/PermissionsPage";
import CategoriesPage from "./features/categories/CategoriesPage";

import SystemsPage from "./features/systems/SystemsPage";
import MySystemsPage from "./features/systems/MySystemsPage";

import ProfilePage from "./features/profile/ProfilePage";

import CreateTicketPage from "./features/tickets/CreateTicketPage";
import MyTicketsPage from "./features/tickets/MyTicketsPage";
import TicketDetailsPage from "./features/tickets/TicketDetailsPage";

function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg">
        <div
          role="status"
          aria-label="Loading"
          className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-brand"
        />
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Dashboard */}
          <Route index element={<DashboardPage />} />

          {/* My Profile */}
          <Route path="profile" element={<ProfilePage />} />

          {/* User Management */}
          <Route
            path="users"
            element={
              <PermissionRoute permission="users.view">
                <UsersPage />
              </PermissionRoute>
            }
          />

          {/* Role Management */}
          <Route
            path="roles"
            element={
              <PermissionRoute permission="roles.view">
                <RolesPage />
              </PermissionRoute>
            }
          />

          {/* Permission Management */}
          <Route
            path="permissions"
            element={
              <PermissionRoute permission="permissions.view">
                <PermissionsPage />
              </PermissionRoute>
            }
          />

          {/* Category Management */}
          <Route
            path="categories"
            element={
              <PermissionRoute permission="categories.view">
                <CategoriesPage />
              </PermissionRoute>
            }
          />

          {/* My Systems */}
          <Route path="my-systems" element={<MySystemsPage />} />

          {/* System Management */}
          <Route
            path="systems"
            element={
              <PermissionRoute permission="systems.view">
                <SystemsPage />
              </PermissionRoute>
            }
          />

          {/*
            Requester Ticket Management

            All authenticated users can access
            these pages. Laravel validates the
            selected system and ticket type.
          */}

          <Route path="tickets/new" element={<CreateTicketPage />} />

          <Route path="my-tickets" element={<MyTicketsPage />} />

          <Route path="tickets/:ticketId" element={<TicketDetailsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
