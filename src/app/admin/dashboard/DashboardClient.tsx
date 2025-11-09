"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import DashboardContent from "./content/DashboardContent";
import { Users, UserCheck, Car, TrendingUp } from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";

interface StatCard {
  name: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  lightColor: string;
  textColor: string;
}

interface Driver {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    vehicle_type: string;
    profile_picture_url: string;
    created_at: string;
    hourly_rate: number;
    daily_rate: number;
    min_hours: number;
    flexible_hours_from: string;
    flexible_hours_to: string;
    available_days: string[];
    promotional_text: string;
    flat_route_specials: Array<{
      id: string;
      from: string;
      to: string;
      cost: string;
    }>;
    tlc_driver_license_url: string;
    tlc_vehicle_license_url: string;
    verified: boolean;
    active: boolean;
  }

async function getDashboardStats() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Get total drivers count
  const { count: totalDrivers } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true });

  // Get verified drivers count
  const { count: verifiedDrivers } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .eq("verified", true);

  // Get active drivers count
  const { count: activeDrivers } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .eq("active", true);

  // Get recent drivers (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { count: recentDrivers } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .gte("created_at", sevenDaysAgo.toISOString());

  return {
    totalDrivers: totalDrivers || 0,
    verifiedDrivers: verifiedDrivers || 0,
    activeDrivers: activeDrivers || 0,
    recentDrivers: recentDrivers || 0,
  };
}

async function getRecentDrivers() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: drivers } = await supabase
    .from("drivers")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  return drivers || [];
}

export default function DashboardClient() {
  const [stats, setStats] = useState({
    totalDrivers: 0,
    verifiedDrivers: 0,
    activeDrivers: 0,
    recentDrivers: 0,
  });
  const [recentDrivers, setRecentDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, driversData] = await Promise.all([
          getDashboardStats(),
          getRecentDrivers()
        ]);
        
        setStats(statsData);
        setRecentDrivers(driversData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards: StatCard[] = [
    {
      name: "Total Drivers",
      value: stats.totalDrivers,
      icon: Users,
      color: "bg-blue-500",
      lightColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      name: "Verified Drivers",
      value: stats.verifiedDrivers,
      icon: UserCheck,
      color: "bg-green-500",
      lightColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      name: "Active Drivers",
      value: stats.activeDrivers,
      icon: Car,
      color: "bg-yellow-500",
      lightColor: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
    {
      name: "New This Week",
      value: stats.recentDrivers,
      icon: TrendingUp,
      color: "bg-purple-500",
      lightColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    // <AuthGuard requiredRole="admin" fallbackUrl="/admin/login">
      <DashboardContent statCards={statCards} recentDrivers={recentDrivers} />
    // </AuthGuard>
  );
}
