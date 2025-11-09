import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase-server';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    
    const formData = await request.formData();
    
    // Extract form fields
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const password = formData.get('password') as string;

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if rider already exists in our database
    const { data: existingRider } = await supabase
      .from('riders')
      .select('id')
      .or(`email.eq.${email},phone.eq.${phone}`)
      .maybeSingle();

    if (existingRider) {
      return NextResponse.json(
        { error: 'Rider with this email or phone already exists' },
        { status: 409 }
      );
    }

    const serverSupabaseClient = await createServerSupabaseClient();

    // Create Supabase Auth user
    const { data: authData, error: authError } = await serverSupabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          phone: phone,
          role: 'rider'
        }
      }
    });

    if (authError) {
      console.error('Auth signup error:', authError);
      return NextResponse.json(
        { error: 'Failed to create user account', details: authError.message },
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'Failed to create user account' },
        { status: 400 }
      );
    }

    // Ensure we have a session for RLS-protected insert
    if (!authData.session) {
      const { data: signInData, error: signInError } = await serverSupabaseClient.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        return NextResponse.json(
          { error: 'Failed to create session after signup', details: signInError.message },
          { status: 400 }
        );
      }
      authData.session = signInData.session;
    }

    // Create rider record with auth user ID using the authenticated server client (RLS: user_id = auth.uid())
    const { data: rider, error } = await serverSupabaseClient
      .from('riders')
      .insert([
        {
          user_id: authData.user.id,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          role: 'rider',
          verified: false,
          active: true,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to create rider profile', details: error.message },
        { status: 500 }
      );
    }

    // No need to create a separate profile record since we have the riders table

    // Return success response with auth session
    return NextResponse.json({
      success: true,
      message: 'Rider profile created successfully',
      data: {
        id: rider.id,
        firstName: rider.first_name,
        lastName: rider.last_name,
        email: rider.email,
        phone: rider.phone,
      },
      session: authData.session, // Include auth session for immediate login
    }, { status: 201 });

  } catch (error) {
    console.error('Rider signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
