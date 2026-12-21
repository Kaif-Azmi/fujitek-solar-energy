import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_AUTH_COOKIE, verifyAdminSessionToken } from "@/lib/admin-auth";
import AdminCard from "@/components/admin/AdminCard";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Manage Products, Services, Projects, and Banners from one place.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {["Products", "Services", "Projects", "Banners", "Blog", "Leads"].map(label => (
          <Link key={label} href={`/admin/${label.toLowerCase()}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300">
            <p className="text-lg font-semibold">{label}</p>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
              Manage <ArrowUpRight size={16} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <ScrollReveal delay={0.1}>
        <AdminCard>
          <h2 className="text-lg font-semibold text-slate-900">Cloudinary Image Management</h2>
          <p className="mt-2 text-sm text-slate-600">
            Use section pages to upload images securely, toggle active status, filter records, and delete images from Cloudinary.
          </p>
        </AdminCard>
      </ScrollReveal>
    </div>
  );
}
