import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Hammer,
  FileText,
  BriefcaseBusiness,
  CalendarCheck,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Send,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/prospects", label: "Prospects", icon: Users },
  { to: "/discover", label: "Discover", icon: Search },
  { to: "/demo-builder", label: "Demo Builder", icon: Hammer },
  { to: "/outreach", label: "Outreach", icon: Send },
  { to: "/proposals", label: "Proposals", icon: FileText },
  { to: "/clients", label: "Clients", icon: BriefcaseBusiness },
  { to: "/reminders", label: "Reminders", icon: CalendarCheck },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("cd-sidebar-collapsed") === "true"
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("cd-sidebar-collapsed", String(collapsed));
  }, [collapsed]);

  function closeMobileNav() {
    setMobileOpen(false);
  }

  return (
    <div
      className={`app-shell ${collapsed ? "sidebar-collapsed" : ""} ${
        mobileOpen ? "mobile-nav-open" : ""
      }`}
    >
      {/* Mobile menu button */}
      <button
        className="mobile-menu-button"
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      {/* Mobile backdrop */}
      <div className="sidebar-backdrop" onClick={closeMobileNav} />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top-row">
          <div className="brand">
            <div className="brand-mark">CD</div>
            <div className="brand-text">
              <strong>Crafted Digital</strong>
              <span>Operating System</span>
            </div>
          </div>
          <button
            className="icon-button mobile-close"
            type="button"
            onClick={closeMobileNav}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <button
          className="collapse-button"
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          <span>{collapsed ? "Expand" : "Collapse"}</span>
        </button>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={closeMobileNav}
                title={item.label}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="workspace-pill">Crafted Digital</div>
          <div className="user-card">
            <div className="user-card-text">
              <strong>Agency Owner</strong>
              <span>Local preview mode</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
