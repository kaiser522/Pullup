import { NextRequest, NextResponse } from 'next/server';
import { sendOTP, generateOTP, validatePhoneNumber } from '@/lib/telnyx-service';
import { otpStore } from '@/lib/otp-store';

/**
 * POST /api/auth/send-otp
 * Send OTP code to phone number via Telnyx
 */
export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, role } = await request.json();

    // Validate input
    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    if (!role || !['driver', 'rider'].includes(role)) {
      return NextResponse.json(
        { error: 'Valid role (driver or rider) is required' },
        { status: 400 }
      );
    }

    // Validate phone number format
    if (!validatePhoneNumber(phoneNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Please include country code (e.g., +1234567890)' },
        { status: 400 }
      );
    }

    // Check if OTP was recently sent (rate limiting)
    if (otpStore.exists(phoneNumber)) {
      return NextResponse.json(
        { error: 'OTP already sent. Please wait before requesting a new one.' },
        { status: 429 }
      );
    }

    // Generate OTP
    const otp = generateOTP();

    // Store OTP
    otpStore.set(phoneNumber, otp);

    // Send OTP via Telnyx
    try {
      await sendOTP({
        phoneNumber,
        otp,
      });

      return NextResponse.json({
        success: true,
        message: 'OTP sent successfully',
        // Don't send OTP in response for security
      });
    } catch (error) {
      // Remove stored OTP if sending failed
      otpStore.delete(phoneNumber);

      console.error('Telnyx SMS error:', error);
      
      return NextResponse.json(
        { 
          error: 'Failed to send OTP. Please try again later.',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

