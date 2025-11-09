"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import DashboardClient from "./DashboardClient";

export default function AdminDashboard() {
  return (
    // <AuthGuard requiredRole="admin" fallbackUrl="/admin/login">
      <DashboardClient />
    // </AuthGuard>
  );
}