import { createPageSupabaseClient } from "@/lib/supabase";
import VerificationPageContent from "./content/VerificationPageContent";

async function getPendingVerifications() {
  const supabase = createPageSupabaseClient();

  const { data: drivers } = await supabase
    .from("drivers")
    .select("*")
    .eq("verified", false)
    .eq("active", true)
    .order("created_at", { ascending: false });

  return drivers || [];
}

async function getVerificationStats() {
  const supabase = createPageSupabaseClient();

  const { count: pending } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .eq("verified", false)
    .eq("active", true);

  const { count: verified } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .eq("verified", true);

  const { count: rejected } = await supabase
    .from("drivers")
    .select("*", { count: "exact", head: true })
    .eq("active", false);

  return {
    pending: pending || 0,
    verified: verified || 0,
    rejected: rejected || 0,
  };
}

export default async function VerificationPage() {
  const pendingDrivers = await getPendingVerifications();
  const stats = await getVerificationStats();

  const statCards = [
    {
      name: "Pending Review",
      value: stats.pending,
      iconName: "Clock",
      color: "bg-yellow-500",
    },
    {
      name: "Verified",
      value: stats.verified,
      iconName: "UserCheck",
      color: "bg-green-500",
    },
    {
      name: "Rejected",
      value: stats.rejected,
      iconName: "UserX",
      color: "bg-red-500",
    },
  ];

  return (
    <VerificationPageContent pendingDrivers={pendingDrivers} statCards={statCards} />
  );
}