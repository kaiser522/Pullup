import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

const VALID_AIRPORT_CODES = new Set(['JFK', 'LGA', 'EWR']);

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

    // Get driver profile
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('*')
      .eq('id', user.id)
      .single();

    if (driverError || !driver) {
      return NextResponse.json(
        { error: 'Driver profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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

    const formData = await request.formData();

    // Build update object
    const updates: Record<string, unknown> = {};

    // Handle text fields
    const textFields = [
      'first_name', 'last_name', 'email', 'phone', 'vehicle_type',
      'hourly_rate', 'min_hours', 'daily_rate', 'flexible_hours_from',
      'flexible_hours_to', 'promotional_text', 'payment_methods', 'location', 'address',
      'trustap_link'
    ];

    textFields.forEach(field => {
      const value = formData.get(field);
      if (value !== null) {
        if (field === 'hourly_rate' || field === 'daily_rate' || field === 'min_hours') {
          updates[field] = value ? parseFloat(value.toString()) : null;
        } else {
          updates[field] = value ? value.toString() : null;
        }
      }
    });

    // Handle JSON fields
    const jsonFields = ['available_days', 'flat_route_specials', 'distance_rates', 'vehicle_photo_urls', 'airport_list'];
    jsonFields.forEach(field => {
      const value = formData.get(field);
      if (value !== null) {
        try {
          updates[field] = value ? JSON.parse(value.toString()) : null;
        } catch {
          // If parsing fails, set to null
          updates[field] = null;
        }
      }
    });

    // Handle image URLs (already uploaded)
    const imageFields = [
      'profile_picture_url', 
      'tlc_driver_license_url', 'tlc_vehicle_license_url'
    ];
    imageFields.forEach(field => {
      const value = formData.get(field);
      if (value !== null) {
        updates[field] = value ? value.toString() : null;
      }
    });

    // Handle amenities booleans
    const amenityBooleans = ['wheelchair_available', 'luggage_available', 'offers_airport_runs'] as const;
    amenityBooleans.forEach(field => {
      const value = formData.get(field);
      if (value !== null) {
        updates[field] = value === 'true';
      }
    });

    if ('airport_list' in updates) {
      const value = updates['airport_list'];
      if (Array.isArray(value)) {
        const sanitized = Array.from(
          new Set(
            value
              .map((code) =>
                typeof code === 'string' ? code.toUpperCase().trim() : ''
              )
              .filter((code) => code.length > 0 && VALID_AIRPORT_CODES.has(code))
          )
        );
        updates['airport_list'] = sanitized;
      } else if (value === null) {
        updates['airport_list'] = [];
      }
    }

    if (
      'offers_airport_runs' in updates &&
      updates['offers_airport_runs'] === false
    ) {
      updates['airport_list'] = [];
    }

    if (
      updates['offers_airport_runs'] === true &&
      'airport_list' in updates &&
      Array.isArray(updates['airport_list']) &&
      (updates['airport_list'] as string[]).length === 0
    ) {
      return NextResponse.json(
        { error: 'Select at least one airport when airport runs are enabled' },
        { status: 400 }
      );
    }

    // Update timestamp
    updates.updated_at = new Date().toISOString();

    // Update driver profile
    const { data: updatedDriver, error: updateError } = await supabase
      .from('drivers')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error('Update error:', updateError);
      return NextResponse.json(
        { error: 'Failed to update profile', details: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedDriver,
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    // Delete driver profile
    const { error: deleteError } = await supabase
      .from('drivers')
      .delete()
      .eq('id', user.id);

    if (deleteError) {
      console.error('Delete error:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete profile' },
        { status: 500 }
      );
    }

    // Also delete auth user (optional - you might want to soft delete instead)
    // await supabase.auth.admin.deleteUser(user.id);

    return NextResponse.json({
      success: true,
      message: 'Profile deleted successfully',
    });
  } catch (error) {
    console.error('Profile delete error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
