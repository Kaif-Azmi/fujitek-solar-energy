"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Wrench, PanelsTopLeft, Images, BookOpen, Users, LogOut } from "lucide-react";

type Props = {
  children: React.ReactNode;
};

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/projects", label: "Projects", icon: PanelsTopLeft },
  { href: "/admin/banners", label: "Banners", icon: Images },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/leads", label: "Leads", icon: Users },
];

export default function AdminLayoutShell({ children }: Props) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-6 p-4 lg:grid-cols-[224px_minmax(0,1fr)] md:p-6">
        <aside className="relative min-w-0 self-start rounded-2xl bg-[var(--midnight)] p-4 text-white shadow-sm lg:sticky lg:top-6">
          <div className="mb-4 border-b border-white/15 px-2 pb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">Fujitek Solar</p>
            <h2 className="mt-1 text-lg font-semibold text-white">Admin panel</h2>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "text-blue-100 hover:bg-white/10"
                  }`}
                >
                  <item.icon size={17} aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="max-lg:absolute max-lg:right-4 max-lg:top-5 lg:mt-6 lg:border-t lg:border-white/15 lg:pt-4">
            <form action="/api/admin/logout" method="post">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
              >
                <LogOut size={16} aria-hidden />
                Logout
              </button>
            </form>
          </div>
        </aside>

        <main className="min-w-0 py-3">
          {children}
        </main>
      </div>
    </div>
  );
}
