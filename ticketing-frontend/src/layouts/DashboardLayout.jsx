import { useEffect, useRef, useState } from "react";

import { NavLink, Outlet, useLocation, useNavigate } from "react-router";

import {
  ChevronRight,
  KeyRound,
  Layers3,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  ShieldCheck,
  Ticket,
  UsersRound,
  X,
  ClipboardList,
} from "lucide-react";

import UniversityMark from "../components/UniversityMark";
import { useAuth } from "../context/AuthContext";
import { can } from "../utils/permissions";
import useTimedMessage from "../hooks/useTimedMessage";

/*
|--------------------------------------------------------------------------
| Sidebar navigation
|--------------------------------------------------------------------------
|
| Navigation remains dynamic according to
| the authenticated user's permissions.
|
*/

const navigation = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    permission: null,
  },
  {
    label: "Users",
    path: "/users",
    icon: UsersRound,
    permission: "users.view",
  },
  {
    label: "Roles",
    path: "/roles",
    icon: ShieldCheck,
    permission: "roles.view",
  },
  {
    label: "Permissions",
    path: "/permissions",
    icon: KeyRound,
    permission: "permissions.view",
  },
  {
    label: "Categories",
    path: "/categories",
    icon: Layers3,
    permission: "categories.view",
  },
  {
    label: "My Systems",
    path: "/my-systems",
    icon: Monitor,
    permission: null,
  },
  {
    label: "Systems",
    path: "/systems",
    icon: Layers3,
    permission: "systems.view",
  },
];

/*
|--------------------------------------------------------------------------
| Shared navigation item
|--------------------------------------------------------------------------
*/

function SidebarLink({ item, onNavigate }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          "group flex min-h-11 items-center gap-3",
          "rounded-xl px-4 py-3",
          "text-sm font-medium",
          "transition-colors duration-150",
          "focus-visible:outline-2",
          "focus-visible:outline-offset-2",
          "focus-visible:outline-brand",

          isActive
            ? "bg-red-50 font-semibold text-brand"
            : "text-slate-600 hover:bg-slate-50 hover:text-brand",
        ].join(" ")
      }
    >
      <Icon size={19} aria-hidden="true" className="shrink-0" />

      <span className="min-w-0 flex-1 truncate">{item.label}</span>
    </NavLink>
  );
}

/*
|--------------------------------------------------------------------------
| Sidebar content
|--------------------------------------------------------------------------
|
| Three independent sections:
|
| 1. Fixed header
| 2. Scrollable navigation
| 3. Fixed profile footer
|
*/

function SidebarContent({ user, onNavigate, onClose }) {
  const visibleLinks = navigation.filter(
    (item) => !item.permission || can(user, item.permission),
  );

  const displayName = user?.name || user?.username || "User";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
      {/* ===================================
          1. FIXED SIDEBAR HEADER
          =================================== */}

      <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <UniversityMark size="small" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold tracking-tight text-brand-deep">
              USJ CITS Desk
            </h1>

            <p className="mt-1 truncate text-xs text-slate-500">
              Systems Support Portal
            </p>
          </div>

          {/* MOBILE CLOSE BUTTON */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* ===================================
          2. SCROLLABLE NAVIGATION
          =================================== */}

      <div
        className={[
          "min-h-0 flex-1",
          "overflow-y-auto overflow-x-hidden",
          "overscroll-contain",
          "px-3 py-5",
        ].join(" ")}
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#CBD5E1 transparent",
        }}
      >
        {/* WORKSPACE TITLE */}
        <div className="mb-3 px-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </p>
        </div>

        {/* DYNAMIC WORKSPACE LINKS */}
        <nav aria-label="Workspace navigation" className="space-y-1">
          {visibleLinks.map((item) => (
            <SidebarLink key={item.path} item={item} onNavigate={onNavigate} />
          ))}
        </nav>

        {/* ===================================
    TICKETING NAVIGATION
    =================================== */}

        <div className="mt-8 border-t border-slate-100 pt-6">
          <p className="mb-3 px-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Ticketing
          </p>

          <nav aria-label="Ticket navigation" className="space-y-1">
            {/* CREATE TICKET */}
            <NavLink
              to="/tickets/new"
              onClick={onNavigate}
              className={({ isActive }) =>
                [
                  "group flex min-h-11 items-center gap-3",
                  "rounded-xl px-4 py-3 text-sm font-medium",
                  "transition-colors duration-150",
                  "focus-visible:outline-2",
                  "focus-visible:outline-brand",
                  isActive
                    ? "bg-red-50 font-semibold text-brand"
                    : "text-slate-600 hover:bg-slate-50 hover:text-brand",
                ].join(" ")
              }
            >
              <Ticket size={19} className="shrink-0" aria-hidden="true" />

              <span>New Ticket</span>
            </NavLink>

            {/* MY TICKETS */}
            <NavLink
              to="/my-tickets"
              onClick={onNavigate}
              className={({ isActive }) =>
                [
                  "group flex min-h-11 items-center gap-3",
                  "rounded-xl px-4 py-3 text-sm font-medium",
                  "transition-colors duration-150",
                  "focus-visible:outline-2",
                  "focus-visible:outline-brand",
                  isActive
                    ? "bg-red-50 font-semibold text-brand"
                    : "text-slate-600 hover:bg-slate-50 hover:text-brand",
                ].join(" ")
              }
            >
              <ClipboardList
                size={19}
                className="shrink-0"
                aria-hidden="true"
              />

              <span>My Tickets</span>
            </NavLink>
          </nav>
        </div>
      </div>

      {/* ===================================
          3. FIXED PROFILE FOOTER
          =================================== */}

      <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-3">
        <NavLink
          to="/profile"
          onClick={onNavigate}
          aria-label="View my profile"
          className={({ isActive }) =>
            [
              "group flex w-full items-center gap-3",
              "rounded-xl px-3 py-3",
              "transition-colors duration-150",
              "focus-visible:outline-2",
              "focus-visible:outline-brand",

              isActive ? "bg-red-50" : "bg-slate-50 hover:bg-red-50",
            ].join(" ")
          }
        >
          {/* ACCOUNT AVATAR */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-deep text-base font-bold text-white">
            {initial}
          </div>

          {/* USER DETAILS */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-brand">
              {displayName}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500">
              @{user?.username}
            </p>

            <p className="mt-1 text-[11px] font-semibold text-brand">
              View my profile
            </p>
          </div>

          <ChevronRight
            size={17}
            aria-hidden="true"
            className="shrink-0 text-slate-400 transition-colors group-hover:text-brand"
          />
        </NavLink>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| Dashboard Layout
|--------------------------------------------------------------------------
*/

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  const menuButtonRef = useRef(null);
  const mobileSidebarRef = useRef(null);

  const errorNotice = useTimedMessage(30000);

  const displayName = user?.name || user?.username || "User";

  const initial = displayName.charAt(0).toUpperCase();

  const primaryRole = user?.is_super_admin
    ? "Super Admin"
    : typeof user?.roles?.[0] === "string"
      ? user.roles[0]
      : user?.roles?.[0]?.name || "My Account";

  const currentPage =
    navigation.find((item) => item.path === location.pathname)?.label ||
    "USJ CITS Desk";

  /*
   * Close mobile navigation when
   * the current route changes.
   */
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  /*
   * Mobile UX:
   * - Prevent background page scrolling
   * - Close with Escape
   * - Keep keyboard focus inside drawer
   */
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const sidebar = mobileSidebarRef.current;

    const closeButton = sidebar?.querySelector(
      'button[aria-label="Close navigation menu"]',
    );

    closeButton?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }

      if (event.key !== "Tab" || !sidebar) {
        return;
      }

      const focusable = Array.from(
        sidebar.querySelectorAll("a[href], button:not([disabled])"),
      ).filter((element) => element.getClientRects().length > 0);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);

      menuButtonRef.current?.focus();
    };
  }, [mobileOpen]);

  /*
   * Close mobile drawer when switching
   * to desktop viewport.
   */
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    function handleScreenChange(event) {
      if (event.matches) {
        setMobileOpen(false);
      }
    }

    media.addEventListener("change", handleScreenChange);

    return () => {
      media.removeEventListener("change", handleScreenChange);
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    errorNotice.clear();

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch {
      errorNotice.show("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-app-bg text-slate-900">
      {/* ===================================
          DESKTOP SIDEBAR
          =================================== */}

      <aside
        aria-label="Main sidebar"
        className={[
          "fixed inset-y-0 left-0 z-40",
          "hidden w-72",
          "h-screen h-dvh",
          "overflow-hidden",
          "border-r border-slate-200",
          "bg-white",
          "lg:block",
        ].join(" ")}
      >
        <SidebarContent user={user} />
      </aside>

      {/* ===================================
          MOBILE SIDEBAR OVERLAY
          =================================== */}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />

          {/* MOBILE DRAWER */}
          <aside
            id="mobile-sidebar"
            ref={mobileSidebarRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={[
              "relative h-screen h-dvh",
              "w-[min(18rem,85vw)]",
              "overflow-hidden",
              "bg-white shadow-2xl",
            ].join(" ")}
          >
            <SidebarContent
              user={user}
              onNavigate={() => setMobileOpen(false)}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* ===================================
          MAIN CONTENT
          =================================== */}

      <div className="min-h-screen lg:pl-72">
        {/* STICKY TOP BAR */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-18 items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            {/* LEFT SIDE */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={menuButtonRef}
                type="button"
                aria-label="Open navigation menu"
                aria-controls="mobile-sidebar"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                className="shrink-0 rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-brand lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  USJ CITS Desk
                </p>

                <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                  {currentPage}
                </h2>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* CLICKABLE TOP PROFILE */}
              <NavLink
                to="/profile"
                title="View my profile"
                aria-label="View my profile"
                className={({ isActive }) =>
                  [
                    "group flex items-center gap-3",
                    "rounded-xl px-2 py-2",
                    "transition-colors",
                    "hover:bg-red-50",
                    "focus-visible:outline-2",
                    "focus-visible:outline-brand",
                    isActive ? "bg-red-50" : "",
                  ].join(" ")
                }
              >
                <div className="hidden max-w-40 text-right sm:block">
                  <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-brand">
                    {displayName}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {primaryRole}
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-brand">
                  {initial}
                </div>
              </NavLink>

              {/* LOGOUT BUTTON */}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50"
              >
                <LogOut size={18} />

                <span className="hidden sm:inline">
                  {loggingOut ? "Signing out..." : "Sign out"}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          {errorNotice.message && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {errorNotice.message}
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}
