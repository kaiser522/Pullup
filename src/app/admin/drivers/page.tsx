import { createPageSupabaseClient } from "@/lib/supabase";
import DriversPageContent from "./content/DriversPageContent";

async function getDrivers(searchParams: {
  [key: string]: string | string[] | undefined;
}) {
  const supabase = createPageSupabaseClient();

  let query = supabase
    .from("drivers")
    .select("*")
    .order("created_at", { ascending: false });

  // Apply filters
  const status = searchParams.status as string;
  const verified = searchParams.verified as string;
  const search = searchParams.search as string;

  if (status && status !== "all") {
    query = query.eq("active", status === "active");
  }

  if (verified && verified !== "all") {
    query = query.eq("verified", verified === "verified");
  }

  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  const { data: drivers, error } = await query;

  if (error) {
    console.error("Error fetching drivers:", error);
    return [];
  }

  return drivers || [];
}



export default async function DriversPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>; // Changed to Promise
}) {
  // Await searchParams
  const params = await searchParams;
  const drivers = await getDrivers(params);


  return (
    <DriversPageContent drivers={drivers} />
  );
}
