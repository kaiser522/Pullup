/**
 * Telnyx SMS Service
 * Handles sending SMS messages and OTP codes via Telnyx API
 */

interface SendSMSOptions {
  to: string;
  message: string;
  from?: string; // Optional: Your Telnyx phone number
}

interface SendOTPOptions {
  phoneNumber: string;
  otp: string;
}

interface TelnyxResponse {
  data: {
    id: string;
    record_type: string;
    direction: string;
    from: {
      phone_number: string;
      carrier: string;
      line_type: string;
    };
    to: {
      phone_number: string;
      carrier: string;
      line_type: string;
    };
    message: string;
    status: string;
    created_at: string;
  };
}

/**
 * Send SMS via Telnyx API
 */
export async function sendSMS(options: SendSMSOptions): Promise<TelnyxResponse> {
  const apiKey = process.env.NEXT_PUBLIC_TELNYX_API_KEY;
  const messagingProfileId = process.env.NEXT_PUBLIC_TELNYX_MESSAGING_PROFILE_ID;
  const fromNumber = options.from || process.env.NEXT_PUBLIC_TELNYX_PHONE_NUMBER;

  if (!apiKey) {
    throw new Error('TELNYX_API_KEY is not configured');
  }

  if (!messagingProfileId && !fromNumber) {
    throw new Error('Either TELNYX_MESSAGING_PROFILE_ID or TELNYX_PHONE_NUMBER must be configured');
  }

  const url = 'https://api.telnyx.com/v2/messages';
  
  type TelnyxPayload = 
    | { to: string; text: string; messaging_profile_id: string }
    | { to: string; text: string; from: string };
  
  let payload: TelnyxPayload;

  // Use messaging profile ID if available, otherwise use from number
  if (messagingProfileId) {
    payload = {
      to: options.to,
      text: options.message,
      messaging_profile_id: messagingProfileId,
    };
  } else if (fromNumber) {
    payload = {
      to: options.to,
      text: options.message,
      from: fromNumber,
    };
  } else {
    throw new Error('Either TELNYX_MESSAGING_PROFILE_ID or TELNYX_PHONE_NUMBER must be configured');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.errors?.[0]?.title || 
      `Telnyx API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Send OTP code via SMS
 */
export async function sendOTP(options: SendOTPOptions): Promise<TelnyxResponse> {
  const message = `Your Pull-Up verification code is: ${options.otp}. This code will expire in 10 minutes.`;
  
  return sendSMS({
    to: options.phoneNumber,
    message,
  });
}

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Validate phone number format (basic validation)
 */
export function validatePhoneNumber(phone: string): boolean {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  // Basic validation: should start with + and have 10-15 digits
  return /^\+[1-9]\d{9,14}$/.test(cleaned);
}

