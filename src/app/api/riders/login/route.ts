import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const serverSupabaseClient = await createServerSupabaseClient();

    // Authenticate with Supabase Auth
    const { data: authData, error: authError } = await serverSupabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      console.error('Auth login error:', authError);
      return NextResponse.json(
        { error: 'Invalid credentials', details: authError.message },
        { status: 401 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }

    // Get rider profile data
    const { data: rider, error: riderError } = await serverSupabaseClient
      .from('riders')
      .select('*')
      .eq('user_id', authData.user.id)
      .single();

    if (riderError || !rider) {
      return NextResponse.json(
        { error: 'Rider profile not found' },
        { status: 404 }
      );
    }

    // Check if rider is active
    if (!rider.active) {
      return NextResponse.json(
        { error: 'Rider account is inactive' },
        { status: 403 }
      );
    }

    // Return success response with rider data and session
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        id: rider.id,
        firstName: rider.first_name,
        lastName: rider.last_name,
        email: rider.email,
        phone: rider.phone,
        verified: rider.verified,
        active: rider.active,
      },
      session: authData.session,
    }, { status: 200 });

  } catch (error) {
    console.error('Rider login error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
