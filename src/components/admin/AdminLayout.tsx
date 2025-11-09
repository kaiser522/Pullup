"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  UserCheck,
  QrCode,
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface AdminLayoutClientProps {
  children: React.ReactNode;
  initialAdminUser: {
    id: string;
    email: string;
    role: string;
  } | null;
}

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
  { name: "Drivers", href: "/admin/drivers", icon: Users },
  { name: "Driver Verification", href: "/admin/verification", icon: UserCheck },
  { name: "QR Requests", href: "/admin/qr-requests", icon: QrCode },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayoutClient({
  children,
  initialAdminUser,
}: AdminLayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(initialAdminUser);
  const pathname = usePathname();
  const router = useRouter();

  // Close sidebar when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [sidebarOpen]);

  // Listen for auth state changes
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      console.log("🟡 Auth state changed:", event);

      if (event === "SIGNED_OUT") {
        setAdminUser(null);
        router.push("/admin/login");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      console.log("🔴 Logging out...");

      // Call server-side logout
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      // Also sign out client-side
      await supabase.auth.signOut();

      // Clear local state
      setAdminUser(null);

      // Hard redirect to clear all state
      window.location.href = "/admin/login";
    } catch (error) {
      console.error("Logout failed:", error);
      // Force redirect even if error
      window.location.href = "/admin/login";
    }
  };

  // The AuthGuard will handle authentication checks for protected pages
  // This component just handles the layout

  // If on login page, show login without sidebar
  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Backdrop overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <Link
            href={"/admin/dashboard"}
            className="w-[158px] h-[48px] flex-shrink-0 hover:opacity-80 transition-opacity duration-200"
          >
            <Image
              src={"/logo.svg"}
              alt="logo"
              height={60}
              width={120}
              className="w-full h-full object-cover mix-blend-multiply"
            />
          </Link>
          <button
            type="button"
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-blue-50 text-purple-700 shadow-sm"
                    : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "text-purple-600" : "text-gray-500"
                  }`}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-white">
          <div className="px-4 py-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                <span className="text-sm font-semibold text-white">
                  {adminUser?.email || "Admin"[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {adminUser?.email || "Admin"}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {adminUser?.role || "admin"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 active:bg-red-200 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center h-16 px-6 border-b border-gray-200">
            <Link href="/admin/dashboard">
              <Image
                src={"/logo.svg"}
                alt="logo"
                height={60}
                width={120}
                className="w-full h-full object-cover mix-blend-multiply"
              />
            </Link>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-purple-700 shadow-sm"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      isActive ? "text-purple-600" : "text-gray-500"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex-shrink-0 border-t border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                <span className="text-sm font-semibold text-white">
                  {adminUser?.email || "Admin"[0].toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {adminUser?.email || "Admin"}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {adminUser?.role || "admin"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 lg:hidden bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              type="button"
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link
              href={"/"}
              className="w-[158px] h-[48px] flex-shrink-0 hover:opacity-80 transition-opacity duration-200"
            >
              <Image
                src={"/logo.svg"}
                alt="logo"
                height={80}
                width={150}
                className="w-full h-full object-cover mix-blend-multiply"
              />
            </Link>
            <div className="w-10" />
          </div>
        </header>

        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
