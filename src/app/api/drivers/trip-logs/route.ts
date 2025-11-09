import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

const PAYMENT_TYPES = ["cash", "zelle", "venmo", "cash_app", "other"] as const;
const TRIP_TYPES = [
  "street_hail",
  "pull_up_lead",
  "returning_client",
  "other",
] as const;
const STATUSES = ["logged", "draft", "archived"] as const;

type PaymentType = (typeof PAYMENT_TYPES)[number];
type TripType = (typeof TRIP_TYPES)[number];
type TripStatus = (typeof STATUSES)[number];

interface TripLogPayload {
  tripDate?: string;
  tripTime?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
  fareAmount?: number | string;
  paymentType?: PaymentType;
  tlcLicensePlate?: string | null;
  tripType?: TripType;
  notes?: string | null;
  status?: TripStatus;
}

const isValidDate = (value: string | undefined) => {
  if (!value) return false;
  // Expect ISO format YYYY-MM-DD
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && /^\d{4}-\d{2}-\d{2}$/.test(value);
};

const isValidTime = (value: string | undefined) => {
  if (!value) return false;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
};

const normaliseFare = (value: TripLogPayload["fareAmount"]) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric) || numeric < 0) {
    return NaN;
  }
  return Number(numeric.toFixed(2));
};

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const logId = searchParams.get("id");

    if (logId) {
      const { data, error } = await supabase
        .from("driver_trip_logs")
        .select("*")
        .eq("id", logId)
        .eq("driver_id", user.id)
        .maybeSingle();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      if (!data) {
        return NextResponse.json({ error: "Trip log not found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, data }, { status: 200 });
    }

    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");

    const limit = limitParam ? Number(limitParam) : 50;
    const offset = offsetParam ? Number(offsetParam) : 0;

    if ((limitParam && Number.isNaN(limit)) || limit < 1 || limit > 100) {
      return NextResponse.json({ error: "Invalid limit" }, { status: 400 });
    }

    if ((offsetParam && Number.isNaN(offset)) || offset < 0) {
      return NextResponse.json({ error: "Invalid offset" }, { status: 400 });
    }

    let query = supabase
      .from("driver_trip_logs")
      .select("*", { count: "exact" })
      .eq("driver_id", user.id)
      .order("trip_date", { ascending: false })
      .order("trip_time", { ascending: false });

    if (limit) {
      query = query.range(offset, offset + limit - 1);
    }

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        data: data ?? [],
        total: count ?? 0,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Trip logs GET error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const body = (await request.json()) as TripLogPayload;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      tripDate,
      tripTime,
      pickupAddress,
      dropoffAddress,
      fareAmount,
      paymentType,
      tlcLicensePlate,
      tripType,
      notes,
      status = "logged",
    } = body;

    if (!isValidDate(tripDate)) {
      return NextResponse.json({ error: "Invalid trip date" }, { status: 400 });
    }

    if (!isValidTime(tripTime)) {
      return NextResponse.json({ error: "Invalid trip time" }, { status: 400 });
    }

    if (!pickupAddress?.trim() || !dropoffAddress?.trim()) {
      return NextResponse.json(
        { error: "Pickup and drop-off addresses are required" },
        { status: 400 }
      );
    }

    const normalizedFare = normaliseFare(fareAmount);
    if (normalizedFare === null || Number.isNaN(normalizedFare)) {
      return NextResponse.json({ error: "Fare amount must be a positive number" }, { status: 400 });
    }

    if (!paymentType || !PAYMENT_TYPES.includes(paymentType)) {
      return NextResponse.json({ error: "Invalid payment type" }, { status: 400 });
    }

    if (!tripType || !TRIP_TYPES.includes(tripType)) {
      return NextResponse.json({ error: "Invalid trip type" }, { status: 400 });
    }

    if (status && !STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const insertPayload = {
      driver_id: user.id,
      trip_date: tripDate,
      trip_time: tripTime,
      pickup_address: pickupAddress.trim(),
      dropoff_address: dropoffAddress.trim(),
      fare_amount: normalizedFare,
      payment_type: paymentType,
      tlc_license_plate: tlcLicensePlate?.trim() || null,
      trip_type: tripType,
      notes: notes?.trim() || null,
      status,
    };

    const { data, error } = await supabase
      .from("driver_trip_logs")
      .insert([insertPayload])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    console.error("Trip logs POST error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const body = (await request.json()) as TripLogPayload & { logId?: string };

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      logId,
      tripDate,
      tripTime,
      pickupAddress,
      dropoffAddress,
      fareAmount,
      paymentType,
      tlcLicensePlate,
      tripType,
      notes,
      status,
    } = body;

    if (!logId) {
      return NextResponse.json({ error: "Trip log ID is required" }, { status: 400 });
    }

    if (!isValidDate(tripDate)) {
      return NextResponse.json({ error: "Invalid trip date" }, { status: 400 });
    }

    if (!isValidTime(tripTime)) {
      return NextResponse.json({ error: "Invalid trip time" }, { status: 400 });
    }

    if (!pickupAddress?.trim() || !dropoffAddress?.trim()) {
      return NextResponse.json(
        { error: "Pickup and drop-off addresses are required" },
        { status: 400 }
      );
    }

    const normalizedFare = normaliseFare(fareAmount);
    if (normalizedFare === null || Number.isNaN(normalizedFare)) {
      return NextResponse.json({ error: "Fare amount must be a positive number" }, { status: 400 });
    }

    if (!paymentType || !PAYMENT_TYPES.includes(paymentType)) {
      return NextResponse.json({ error: "Invalid payment type" }, { status: 400 });
    }

    if (!tripType || !TRIP_TYPES.includes(tripType)) {
      return NextResponse.json({ error: "Invalid trip type" }, { status: 400 });
    }

    if (status && !STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatePayload = {
      trip_date: tripDate,
      trip_time: tripTime,
      pickup_address: pickupAddress.trim(),
      dropoff_address: dropoffAddress.trim(),
      fare_amount: normalizedFare,
      payment_type: paymentType,
      tlc_license_plate: tlcLicensePlate?.trim() || null,
      trip_type: tripType,
      notes: notes?.trim() || null,
      status: status ?? "logged",
    };

    const { data, error } = await supabase
      .from("driver_trip_logs")
      .update(updatePayload)
      .eq("id", logId)
      .eq("driver_id", user.id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!data) {
      return NextResponse.json(
        { error: "Trip log not found or you do not have permission" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("Trip logs PUT error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { searchParams } = new URL(request.url);
    let logId = searchParams.get("id");

    if (!logId) {
      try {
        const body = await request.json();
        logId = body?.logId ?? body?.id ?? null;
      } catch {
        // Ignore JSON parse errors if body is empty
        logId = logId ?? null;
      }
    }

    if (!logId) {
      return NextResponse.json({ error: "Trip log ID is required" }, { status: 400 });
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from("driver_trip_logs")
      .delete()
      .eq("id", logId)
      .eq("driver_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Trip logs DELETE error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

