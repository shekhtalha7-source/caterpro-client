import DashboardLayout from "@/app/components/shared/DashboardLayout";

/**
 * Catering Manager dashboard route segment layout. Wraps every /manager
 * page with the shared DashboardLayout (Manager navigation is chosen by
 * role inside it).
 */
export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
