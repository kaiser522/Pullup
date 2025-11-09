import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('id');

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch post - RLS will ensure user can only access their own posts
    const { data, error } = await supabase
      .from('rider_posts')
      .select('*')
      .eq('id', postId)
      .eq('user_id', user.id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message || 'Post not found' }, { status: 404 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      pickupLocation,
      destination,
      rideType,
      phone,
      notes,
      dateTime,
      passengers,
      luggage,
      budget,
    } = await request.json();

    if (!pickupLocation || !destination || !rideType || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const budgetValue =
      budget === undefined || budget === null || budget === ""
        ? null
        : Number(budget);

    if (budgetValue !== null && !Number.isFinite(budgetValue)) {
      return NextResponse.json({ error: 'Budget must be a valid number' }, { status: 400 });
    }

    if (budgetValue !== null && budgetValue < 0) {
      return NextResponse.json({ error: 'Budget cannot be negative' }, { status: 400 });
    }

    // Get current user for user_id
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Insert post; RLS requires user_id = auth.uid()
    const { data, error } = await supabase
      .from('rider_posts')
      .insert([
        {
          user_id: user.id,
          pickup_location: pickupLocation,
          destination,
          ride_type: rideType,
          phone,
          notes,
          date_time: dateTime ?? null,
          passengers: passengers ?? null,
          luggage: luggage ?? null,
          budget: budgetValue,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      postId,
      pickupLocation,
      destination,
      rideType,
      phone,
      notes,
      dateTime,
      passengers,
      luggage,
      budget,
    } = await request.json();

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    if (!pickupLocation || !destination || !rideType || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const budgetValue =
      budget === undefined || budget === null || budget === ""
        ? null
        : Number(budget);

    if (budgetValue !== null && !Number.isFinite(budgetValue)) {
      return NextResponse.json({ error: 'Budget must be a valid number' }, { status: 400 });
    }

    if (budgetValue !== null && budgetValue < 0) {
      return NextResponse.json({ error: 'Budget cannot be negative' }, { status: 400 });
    }

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Update post; RLS requires user_id = auth.uid()
    const { data, error } = await supabase
      .from('rider_posts')
      .update({
        pickup_location: pickupLocation,
        destination,
        ride_type: rideType,
        phone,
        notes,
        date_time: dateTime ?? null,
        passengers: passengers ?? null,
        luggage: luggage ?? null,
        budget: budgetValue,
      })
      .eq('id', postId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Post not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}


