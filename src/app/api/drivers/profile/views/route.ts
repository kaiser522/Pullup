import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createClient } from '@supabase/supabase-js';

// POST endpoint to log a view
export async function POST(request: NextRequest) {
  try {
    // Use service role key for public inserts to bypass RLS
    // This is safe because we validate the driver exists before inserting
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
    
    const { driverId } = await request.json();

    if (!driverId) {
      return NextResponse.json(
        { error: 'Driver ID is required' },
        { status: 400 }
      );
    }

    // Verify driver exists
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id')
      .eq('id', driverId)
      .single();

    if (driverError || !driver) {
      return NextResponse.json(
        { error: 'Driver not found' },
        { status: 404 }
      );
    }

    // Get client IP and user agent
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    // Extract first IP from x-forwarded-for if it contains multiple IPs
    const ipAddress = forwardedFor 
      ? forwardedFor.split(',')[0].trim()
      : (realIp || null);
    const userAgent = request.headers.get('user-agent') || null;

    // Insert view record
    // Note: PostgreSQL INET type can be null, so we pass null instead of 'unknown'
    const { data, error } = await supabase
      .from('driver_profile_views')
      .insert([
        {
          driver_id: driverId,
          ip_address: ipAddress,
          user_agent: userAgent,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error logging view:', error);
      return NextResponse.json(
        { 
          error: 'Failed to log view',
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('View logging error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve view statistics
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get driver profile to verify ownership
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id')
      .eq('id', user.id)
      .single();

    if (driverError || !driver) {
      return NextResponse.json(
        { error: 'Driver profile not found' },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'today'; // 'today', 'week', 'month', 'all'

    // Calculate date range based on period
    // Use UTC to match database timestamptz
    let startDate: Date | null = null;
    if (period === 'today') {
      const now = new Date();
      startDate = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        0, 0, 0, 0
      ));
    } else if (period === 'week') {
      const now = new Date();
      startDate = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - 7,
        0, 0, 0, 0
      ));
    } else if (period === 'month') {
      const now = new Date();
      startDate = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - 1,
        now.getUTCDate(),
        0, 0, 0, 0
      ));
    }
    // If period is 'all', startDate remains null

    // Build query
    let query = supabase
      .from('driver_profile_views')
      .select('id', { count: 'exact' })
      .eq('driver_id', driver.id);

    if (startDate) {
      query = query.gte('viewed_at', startDate.toISOString());
    }

    const { count, error } = await query;

    if (error) {
      console.error('Error fetching views:', error);
      return NextResponse.json(
        { 
          error: 'Failed to fetch views',
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        count: count || 0,
        period,
      },
    });
  } catch (error) {
    console.error('View fetch error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

