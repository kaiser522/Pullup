import AdminLayoutClient from "@/components/admin/AdminLayout";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  console.log("AdminLayout");
  // For now, let the client-side handle all authentication logic
  // This prevents server-side authentication checks from blocking the login page
  return <AdminLayoutClient initialAdminUser={null}>{children}</AdminLayoutClient>;
}