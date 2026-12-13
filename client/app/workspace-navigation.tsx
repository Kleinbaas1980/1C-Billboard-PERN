"use client";
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  Wrench,
  Files,
  FileText,
  Users,
  LifeBuoy,
  ScanLine,
  Home,
} from "lucide-react";
export type WorkspaceUser = { name: string; email: string; role: string };
const sections = [
  {
    label: "Portfolio",
    items: [
      {
        id: "dashboard",
        label: "Overview",
        icon: LayoutDashboard,
        href: "/workspace",
      },
      {
        id: "register",
        label: "Asset register",
        icon: ClipboardList,
        href: "/workspace?view=register",
      },
      {
        id: "vehicles",
        label: "Vehicles",
        icon: Truck,
        href: "/workspace?view=vehicles",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        id: "maintenance",
        label: "Maintenance",
        icon: Wrench,
        href: "/workspace?view=maintenance",
      },
      {
        id: "contracts",
        label: "Contracts",
        icon: Files,
        href: "/workspace?view=contracts",
        admin: true,
      },
    ],
  },
  {
    label: "Management",
    items: [
      { id: "reports", label: "Reports", icon: FileText, href: "/report" },
      {
        id: "team",
        label: "Team & asset owners",
        icon: Users,
        href: "/admin",
        admin: true,
      },
      {
        id: "help",
        label: "Help & guidance",
        icon: LifeBuoy,
        href: "/support",
      },
    ],
  },
];
export function WorkspaceSidebar({
  user,
  active,
  onNavigate,
  onScan,
}: {
  user: WorkspaceUser;
  active: string;
  onNavigate?: (view: string) => void;
  onScan?: () => void;
}) {
  return (
    <aside className="sidebar structured-sidebar no-print">
      <a className="brand" href="/" aria-label="1C Asset Management home">
        <img src="/1c-logo-dark.png" alt="1C" />
        <span>
          ASSET
          <br />
          MANAGEMENT
        </span>
      </a>
      <div className="workspace-label">YOUR WORKSPACE</div>
      <nav aria-label="Workspace navigation">
        {sections.map((section) => (
          <div className="nav-group" key={section.label}>
            <span className="nav-group-label">{section.label}</span>
            {section.items
              .filter(
                (item) =>
                  !("admin" in item && item.admin) || user.role === "admin",
              )
              .map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    className={"nav " + (active === item.id ? "active" : "")}
                    aria-current={active === item.id ? "page" : undefined}
                    href={item.href}
                    onClick={(e) => {
                      if (
                        onNavigate &&
                        [
                          "dashboard",
                          "register",
                          "vehicles",
                          "maintenance",
                          "contracts",
                        ].includes(item.id)
                      ) {
                        e.preventDefault();
                        onNavigate(item.id);
                      }
                    }}
                  >
                    <Icon size={19} />
                    {item.label}
                  </a>
                );
              })}
          </div>
        ))}
      </nav>
      {onScan && (
        <button className="sidebar-scan" onClick={onScan}>
          <ScanLine size={19} />
          Scan QR label
        </button>
      )}
      <footer>
        <span className="user-avatar">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <b>{user.name}</b>
          <span>{user.role === "admin" ? "Administrator" : "Assessor"}</span>
          <a href="/login?account=1">Account & sign out</a>
        </div>
      </footer>
    </aside>
  );
}
export function WorkspaceHeader({
  title,
  onScan,
}: {
  title: string;
  onScan?: () => void;
}) {
  return (
    <header className="topbar structured-topbar no-print">
      <div className="workspace-breadcrumb">
        <a href="/workspace">Workspace</a>
        <span>/</span>
        <strong>{title}</strong>
      </div>
      <div className="topbar-actions">
        <a className="header-help" href="/support">
          Help & guidance
        </a>
        <a className="button" href="/">
          <Home size={17} />
          Home
        </a>
        {onScan && (
          <button onClick={onScan}>
            <ScanLine size={17} />
            Scan QR
          </button>
        )}
      </div>
    </header>
  );
}
