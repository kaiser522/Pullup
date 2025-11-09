import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createHash } from 'crypto';
import QRCode from 'qrcode';

const VALID_AIRPORT_CODES = new Set(['JFK', 'LGA', 'EWR']);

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
    const vehicleType = formData.get('vehicleType') as string;
    const hourlyRate = parseFloat(formData.get('hourlyRate') as string);
    const minHours = parseFloat(formData.get('minHours') as string);
    const dailyRate = parseFloat(formData.get('dailyRate') as string);
    const flexibleHoursFrom = formData.get('flexibleHoursFrom') as string;
    const flexibleHoursTo = formData.get('flexibleHoursTo') as string;
    const availableDays = JSON.parse(formData.get('availableDays') as string || '[]');
    const flatRouteSpecials = JSON.parse(formData.get('flatRouteSpecials') as string || '[]');
    const distanceRates = JSON.parse(formData.get('distanceRates') as string || '[]');
    const promotionalText = formData.get('promotionalText') as string;
    const paymentMethods = (formData.get('paymentMethods') as string) || '';
    const offersAirportRuns = (formData.get('offersAirportRuns') as string) === 'true';

    const airportRunsRaw = formData.get('airportRuns');
    let airportRuns: string[] = [];
    if (airportRunsRaw) {
      try {
        const parsed = JSON.parse(airportRunsRaw.toString());
        if (Array.isArray(parsed)) {
          airportRuns = parsed as string[];
        }
      } catch {
        return NextResponse.json(
          { error: 'Invalid airport selection' },
          { status: 400 }
        );
      }
    }

    const normalizedAirportRuns = Array.from(
      new Set(
        airportRuns
          .map((code) =>
            typeof code === 'string' ? code.toUpperCase().trim() : ''
          )
          .filter((code) => code.length > 0 && VALID_AIRPORT_CODES.has(code))
      )
    );

    const profilePicture = formData.get('profilePicture') as File;
    const tlcDriverLicense = formData.get('tlcDriverLicense') as File;
    const vehiclePicture = formData.get('vehiclePicture') as File;
    const tlcVehicleLicense = formData.get('tlcVehicleLicense') as File;
    const password = formData.get('password') as string;

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !vehicleType || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    if (!paymentMethods.trim()) {
      return NextResponse.json(
        { error: 'Please select at least one payment method' },
        { status: 400 }
      );
    }

    if (offersAirportRuns && normalizedAirportRuns.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one airport you serve' },
        { status: 400 }
      );
    }


    // Validate required images
    if (!profilePicture || profilePicture.size === 0) {
      return NextResponse.json(
        { error: 'Profile picture is required' },
        { status: 400 }
      );
    }

    // TLC licenses are optional - no validation needed

    if (!vehiclePicture || vehiclePicture.size === 0) {
      return NextResponse.json(
        { error: 'Vehicle picture is required' },
        { status: 400 }
      );
    }

    // Validate rates
    if (isNaN(hourlyRate) || isNaN(dailyRate) || hourlyRate <= 0 || dailyRate <= 0) {
      return NextResponse.json(
        { error: 'Valid hourly and daily rates are required' },
        { status: 400 }
      );
    }

    // Validate minimum hours
    if (isNaN(minHours) || minHours <= 0) {
      return NextResponse.json(
        { error: 'Valid minimum hours is required' },
        { status: 400 }
      );
    }

    // Validate flexible hours (optional - if one is provided, both must be provided)
    if ((flexibleHoursFrom && !flexibleHoursTo) || (!flexibleHoursFrom && flexibleHoursTo)) {
      return NextResponse.json(
        { error: 'Both start and end times must be provided together' },
        { status: 400 }
      );
    }

    // Validate available days (optional)
    if (availableDays && (!Array.isArray(availableDays) || availableDays.length === 0)) {
      return NextResponse.json(
        { error: 'Available days must be a valid array' },
        { status: 400 }
      );
    }

    // Check if driver already exists in our database
    const { data: existingDriver } = await supabase
      .from('drivers')
      .select('id')
      .or(`email.eq.${email},phone.eq.${phone}`)
      .maybeSingle();

    if (existingDriver) {
      return NextResponse.json(
        { error: 'Driver with this email or phone already exists' },
        { status: 409 }
      );
    }


    const serverSupabaseClient = await createServerSupabaseClient();

    const { data: authData, error: authError } = await serverSupabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          phone: phone,
          role: 'driver'
        }
      }
    });

    console.log(authData, 'authData')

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

    // If no session is created, sign in the user immediately
    if (authData.user && !authData.session) {
      const { data: signInData, error: signInError } = await serverSupabaseClient.auth.
      signInWithPassword({
        email,
        password
      });
      
      if (signInError) {
        console.error('Auto sign-in error:', signInError);
        return NextResponse.json(
          { error: 'Failed to auto-sign in user', details: signInError.message },
          { status: 400 }
        );
      }
      
      // Use the sign-in session
      authData.session = signInData.session;
    }

    // Upload images to Supabase Storage if provided
    let profilePictureUrl = '';
    let tlcDriverLicenseUrl = '';
    let vehiclePictureUrl = '';
    let tlcVehicleLicenseUrl = '';

    if (profilePicture && profilePicture.size > 0) {
      try {
        const fileExt = profilePicture.name.split('.').pop();
        const fileName = `profile-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('pullup-assets')
          .upload(fileName, profilePicture, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Profile picture upload error:', uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('pullup-assets')
            .getPublicUrl(fileName);
          
          profilePictureUrl = publicUrl;
        }
      } catch (error) {
        console.error('Profile picture upload failed:', error);
      }
    }

    if (tlcDriverLicense && tlcDriverLicense.size > 0) {
      try {
        const fileExt = tlcDriverLicense.name.split('.').pop();
        const fileName = `tlc-driver-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('pullup-assets')
          .upload(fileName, tlcDriverLicense, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('TLC Driver License upload error:', uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('pullup-assets')
            .getPublicUrl(fileName);
          
          tlcDriverLicenseUrl = publicUrl;
        }
      } catch (error) {
        console.error('TLC Driver License upload failed:', error);
      }
    }

    if (tlcVehicleLicense && tlcVehicleLicense.size > 0) {
      try {
        const fileExt = tlcVehicleLicense.name.split('.').pop();
        const fileName = `tlc-vehicle-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('pullup-assets')
          .upload(fileName, tlcVehicleLicense, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('TLC Vehicle License upload error:', uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('pullup-assets')
            .getPublicUrl(fileName);
          
          tlcVehicleLicenseUrl = publicUrl;
        }
      } catch (error) {
        console.error('TLC Vehicle License upload failed:', error);
      }
    }

    if (vehiclePicture && vehiclePicture.size > 0) {
      try {
        const fileExt = vehiclePicture.name.split('.').pop();
        const fileName = `vehicle-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('pullup-assets')
          .upload(fileName, vehiclePicture, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Vehicle picture upload error:', uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('pullup-assets')
            .getPublicUrl(fileName);
          
          vehiclePictureUrl = publicUrl;
        }
      } catch (error) {
        console.error('Vehicle picture upload failed:', error);
      }
    }
    const passwordHash = createHash('sha256').update(password).digest('hex');


    // Generate QR code for driver
    const publicProfileUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/driver/${authData.user.id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(publicProfileUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Create driver record with auth user ID
    const { data: driver, error } = await supabase
      .from('drivers')
      .insert([
        {
          id: authData.user.id, // Use Supabase Auth user ID
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          vehicle_type: vehicleType,
          hourly_rate: hourlyRate,
          min_hours: minHours,
          daily_rate: dailyRate,
          flexible_hours_from: flexibleHoursFrom || null,
          flexible_hours_to: flexibleHoursTo || null,
          available_days: availableDays && availableDays.length > 0 ? availableDays : null,
          flat_route_specials: flatRouteSpecials && flatRouteSpecials.length > 0 ? flatRouteSpecials : null,
          distance_rates: distanceRates && distanceRates.length > 0 ? distanceRates : null,
          promotional_text: promotionalText || null,
          payment_methods: paymentMethods,
          offers_airport_runs: offersAirportRuns,
          airport_list:
            offersAirportRuns && normalizedAirportRuns.length > 0
              ? normalizedAirportRuns
              : [],
          profile_picture_url: profilePictureUrl || null,
          tlc_driver_license_url: tlcDriverLicenseUrl || null,
          vehicle_photo_urls: vehiclePictureUrl ? [vehiclePictureUrl] : [],
          tlc_vehicle_license_url: tlcVehicleLicenseUrl || null,
          password_hash: passwordHash,
          verified: false,
          active: true,
          role: 'driver',
          qr_code_url: qrCodeDataUrl,
          public_profile_url: publicProfileUrl,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      
      // Cleanup uploaded images if database insert fails
      if (profilePictureUrl) {
        const fileName = profilePictureUrl.split('/').pop();
        if (fileName) {
          await supabase.storage.from('pullup-assets').remove([fileName]);
        }
      }
      if (vehiclePictureUrl) {
        const fileName = vehiclePictureUrl.split('/').pop();
        if (fileName) {
          await supabase.storage.from('pullup-assets').remove([fileName]);
        }
      }

      return NextResponse.json(
        { error: 'Failed to create driver profile', details: error.message },
        { status: 500 }
      );
    }

    // Return success response with auth session
    return NextResponse.json({
      success: true,
      message: 'Driver profile created successfully',
      data: {
        id: driver.id,
        firstName: driver.first_name,
        lastName: driver.last_name,
        email: driver.email,
        phone: driver.phone,
        vehicleType: driver.vehicle_type,
        profilePictureUrl: driver.profile_picture_url,
        vehiclePictureUrl: driver.vehicle_photo_urls && driver.vehicle_photo_urls.length > 0 ? driver.vehicle_photo_urls[0] : null,
      },
      session: authData.session, // Include auth session for immediate login
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}