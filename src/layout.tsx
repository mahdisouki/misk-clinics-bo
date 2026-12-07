import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./auth";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/requests", label: "Requests" },
  { to: "/posts", label: "Blog" },
  { to: "/doctors", label: "Doctors" },
  { to: "/faqs", label: "FAQs" },
  { to: "/reviews", label: "Reviews" },
  { to: "/results", label: "Before / After" },
  { to: "/cases", label: "Case studies" },
  { to: "/packages", label: "Packages" },
  { to: "/settings", label: "Settings" },
];

export function Shell() {
  const { admin, logout } = useAuth();
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col bg-navy text-white">
        <div className="px-5 py-6">
          <p className="text-xs tracking-[0.25em] text-white/60">MISK HAIR</p>
          <p className="mt-1 text-lg font-bold">Back Office</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm ${isActive ? "bg-orange text-white" : "text-white/80 hover:bg-white/10"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-xs">
          <p className="truncate text-white/80">{admin?.email}</p>
          <button type="button" onClick={logout} className="mt-2 text-orange">
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
