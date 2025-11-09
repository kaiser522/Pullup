# Telnyx SMS Integration Setup

This project uses Telnyx for SMS/OTP functionality instead of Twilio.

## Environment Variables Required

Add the following environment variables to your `.env.local` file:

```env
# Telnyx Configuration
TELNYX_API_KEY=your_telnyx_api_key_here

# Option 1: Use Messaging Profile ID (Recommended)
TELNYX_MESSAGING_PROFILE_ID=your_messaging_profile_id_here

# Option 2: Use Phone Number directly (Alternative)
# TELNYX_PHONE_NUMBER=+1234567890
```

## Getting Your Telnyx Credentials

1. **Sign up for Telnyx**
   - Go to [https://portal.telnyx.com/](https://portal.telnyx.com/)
   - Create an account or log in

2. **Get API Key**
   - Navigate to **Settings** → **API Keys**
   - Create a new API key or use an existing one
   - Copy the API key and add it to `TELNYX_API_KEY`

3. **Get Messaging Profile ID (Recommended)**
   
   A Messaging Profile is a container that groups your phone numbers and messaging settings. It's the recommended way to send SMS because it allows you to manage multiple numbers and settings in one place.

   **Step-by-Step Instructions:**
   
   a. **Navigate to Messaging Profiles**
      - In the Telnyx Mission Control Portal, look at the left sidebar menu
      - Click on **"Messaging"** (you should see an icon that looks like a chat/message bubble)
      - Then click on **"Messaging Profiles"** from the submenu
      - You'll see a list of your existing messaging profiles (if any)
   
   b. **Create a New Messaging Profile (if you don't have one)**
      - Click the **"+ Add New Profile"** or **"Create Profile"** button (usually at the top right)
      - Enter a descriptive name for your profile (e.g., "PullUp OTP Messages" or "Production SMS")
      - **Optional Settings:**
        - **Webhook URL**: You can leave this blank for now, or set it up later if you need to receive inbound messages
        - **Alphanumeric Sender ID**: Leave blank (we'll use phone numbers)
        - **Number Pool**: You can assign phone numbers to this profile later
      - Click **"Save"** or **"Create Profile"**
   
   c. **Find Your Messaging Profile ID**
      - After creating or selecting an existing profile, you'll see the profile details page
      - The **Messaging Profile ID** is a UUID (Universally Unique Identifier) that looks like: `40001234-5678-90ab-cdef-1234567890ab`
      - It's usually displayed in one of these places:
        - At the top of the profile details page
        - In the profile settings/information section
        - In the URL when viewing the profile (the ID after `/messaging-profiles/`)
      - **Copy this ID** - it's a long string of characters with hyphens
   
   d. **Alternative: Get ID from API**
      - If you prefer using the API, you can also retrieve it programmatically:
      ```bash
      curl -X GET "https://api.telnyx.com/v2/messaging_profiles" \
        -H "Authorization: Bearer YOUR_API_KEY"
      ```
      - This will return a list of all your messaging profiles with their IDs
   
   e. **Assign a Phone Number to Your Profile (Required)**
      - You need at least one phone number assigned to your messaging profile to send SMS
      - Go to **"Numbers"** → **"Phone Numbers"** in the left sidebar
      - If you don't have a number yet:
        - Click **"Buy Numbers"** or **"Search Numbers"**
        - Search for a number in your desired country/region
        - Purchase the number (Telnyx offers free trial credits)
      - Once you have a number:
        - Click on the phone number
        - Go to the **"Messaging"** tab
        - Select your messaging profile from the dropdown
        - Click **"Save"**
   
   f. **Add to Environment Variables**
      - Copy the Messaging Profile ID you found
      - Add it to your `.env.local` file:
      ```env
      TELNYX_MESSAGING_PROFILE_ID=40001234-5678-90ab-cdef-1234567890ab
      ```
      - Replace the example ID with your actual Messaging Profile ID

   **OR**

4. **Get Phone Number (Alternative)**
   - Go to **Numbers** → **Phone Numbers**
   - Purchase or use an existing phone number
   - Copy the phone number (with country code, e.g., +1234567890)
   - Add it to `TELNYX_PHONE_NUMBER`

## How It Works

1. **Sending OTP**: When a user enters their phone number, the system:
   - Generates a 6-digit OTP code
   - Stores it temporarily (10-minute expiration)
   - Sends it via Telnyx SMS API to the user's phone

2. **Verifying OTP**: When a user enters the OTP code:
   - The system validates the code against the stored OTP
   - Checks expiration and attempt limits (max 5 attempts)
   - Verifies the phone number if successful

## API Endpoints

- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP code

## Features

- ✅ 6-digit OTP generation
- ✅ 10-minute expiration
- ✅ Rate limiting (prevents spam)
- ✅ Max 5 verification attempts
- ✅ Automatic cleanup of expired OTPs
- ✅ Error handling and user feedback

## Testing

For testing purposes, you can use Telnyx's test credentials or test phone numbers. Check Telnyx documentation for test mode setup.

## Production Considerations

1. **OTP Storage**: Currently using in-memory storage. For production, consider:
   - Redis for distributed systems
   - Database table for persistence
   - Session-based storage

2. **Rate Limiting**: Additional rate limiting can be added at the API gateway level

3. **Monitoring**: Set up monitoring for:
   - SMS delivery rates
   - Failed OTP verifications
   - API errors

## Support

For Telnyx API issues, refer to:
- [Telnyx SMS API Documentation](https://developers.telnyx.com/docs/api/v2/messaging)
- [Telnyx Support](https://support.telnyx.com/)

