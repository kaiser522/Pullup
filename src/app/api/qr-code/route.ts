import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { QRCodeService } from '@/lib/qr-code-utils';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const driverId = searchParams.get('driverId');
    const format = searchParams.get('format') || 'png';

    if (!driverId) {
      return NextResponse.json({ error: 'Driver ID is required' }, { status: 400 });
    }

    // Get driver data
    const { data: driver, error } = await supabase
      .from('drivers')
      .select('id, first_name, last_name, email')
      .eq('id', driverId)
      .single();

    if (error || !driver) {
      return NextResponse.json({ error: 'Driver not found' }, { status: 404 });
    }

    // Generate profile URL
    const driverName = `${driver.first_name} ${driver.last_name}`;
    const profileUrl = QRCodeService.generateProfileUrl(driver.id, driverName);

    if (format === 'pdf') {
      const pdfBlob = await QRCodeService.generateQRCodePDF(profileUrl, driverName, driver.id);
      return new NextResponse(pdfBlob, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="qr-code-${driver.id}.pdf"`
        }
      });
    } else {
      const pngBlob = await QRCodeService.generateQRCodePNG(profileUrl);
      return new NextResponse(pngBlob, {
        headers: {
          'Content-Type': 'image/png',
          'Content-Disposition': `attachment; filename="qr-code-${driver.id}.png"`
        }
      });
    }
  } catch (error) {
    console.error('QR code generation error:', error);
    return NextResponse.json({ error: 'Failed to generate QR code' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { driverId, driverName, driverEmail } = await request.json();

    if (!driverId || !driverName || !driverEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate profile URL
    const profileUrl = QRCodeService.generateProfileUrl(driverId, driverName);

    // Store QR code request in database
    const { data, error } = await supabase
      .from('qr_code_requests')
      .insert([
        {
          driver_id: driverId,
          driver_name: driverName,
          driver_email: driverEmail,
          profile_url: profileUrl,
          status: 'pending',
          requested_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to create QR code request' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Free kit request submitted successfully',
      requestId: data.id 
    });
  } catch (error) {
    console.error('QR code request error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
