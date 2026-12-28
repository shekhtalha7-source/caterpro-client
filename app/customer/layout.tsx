import DashboardLayout from "@/app/components/shared/DashboardLayout";

/**
 * Customer dashboard route segment layout. Wraps every /customer page with
 * the shared DashboardLayout (Customer navigation is chosen by role inside it).
 */
export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
