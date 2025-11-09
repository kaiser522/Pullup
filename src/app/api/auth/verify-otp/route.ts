import { NextRequest, NextResponse } from 'next/server';
import { validatePhoneNumber } from '@/lib/telnyx-service';
import { otpStore } from '@/lib/otp-store';

/**
 * POST /api/auth/verify-otp
 * Verify OTP code for phone number
 */
export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, otp, role } = await request.json();

    // Validate input
    if (!phoneNumber || !otp) {
      return NextResponse.json(
        { error: 'Phone number and OTP are required' },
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
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Validate OTP format (6 digits)
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'OTP must be 6 digits' },
        { status: 400 }
      );
    }

    // Verify OTP
    const isValid = otpStore.verify(phoneNumber, otp);

    if (!isValid) {
      const remainingAttempts = otpStore.getRemainingAttempts(phoneNumber);
      
      if (remainingAttempts === 0) {
        return NextResponse.json(
          { 
            error: 'OTP verification failed. Maximum attempts exceeded. Please request a new OTP.',
            remainingAttempts: 0
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Invalid OTP. Please try again.',
          remainingAttempts
        },
        { status: 400 }
      );
    }

    // OTP verified successfully
    return NextResponse.json({
      success: true,
      message: 'Phone number verified successfully',
      verified: true,
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

