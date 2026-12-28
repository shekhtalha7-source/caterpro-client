import DashboardLayout from "@/app/components/shared/DashboardLayout";

/**
 * Admin dashboard route segment layout. Wraps every /admin page with the
 * shared DashboardLayout (Admin navigation is chosen by role inside it).
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
