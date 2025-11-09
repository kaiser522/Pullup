# Detailed Guide: Getting Your Telnyx Messaging Profile ID

This guide provides step-by-step instructions with detailed explanations for getting your Telnyx Messaging Profile ID.

## What is a Messaging Profile?

A **Messaging Profile** is a container in Telnyx that:
- Groups your phone numbers together
- Manages messaging settings and configurations
- Allows you to send SMS from multiple numbers under one profile
- Simplifies number management and routing

**Why use it?** Instead of specifying individual phone numbers each time, you can use one Messaging Profile ID that automatically routes messages through your configured numbers.

---

## Step-by-Step Instructions

### Step 1: Log into Telnyx Portal

1. Go to [https://portal.telnyx.com/](https://portal.telnyx.com/)
2. Log in with your credentials
3. If you don't have an account, click **"Sign Up"** and create one (free trial available)

### Step 2: Navigate to Messaging Profiles

1. Once logged in, look at the **left sidebar menu**
2. Find and click on **"Messaging"** (icon usually looks like a chat bubble or message)
3. From the submenu that appears, click on **"Messaging Profiles"**
4. You'll now see a page listing all your messaging profiles (may be empty if you're new)

### Step 3: Create a New Messaging Profile

**If you already have a messaging profile, skip to Step 4.**

1. On the Messaging Profiles page, look for a button that says:
   - **"+ Add New Profile"** or
   - **"Create Profile"** or
   - **"New Messaging Profile"**
   (Usually located at the top right of the page)

2. Click the button to open the creation form

3. Fill in the required information:
   - **Profile Name**: Enter a descriptive name (e.g., "PullUp OTP Messages", "Production SMS", "Development")
   - **Webhook URL** (Optional): Leave blank for now unless you need to receive inbound messages
   - **Alphanumeric Sender ID** (Optional): Leave blank (we'll use phone numbers)
   - **Number Pool** (Optional): You can assign numbers later

4. Click **"Save"** or **"Create Profile"**

5. You should see a success message and be redirected to the profile details page

### Step 4: Find Your Messaging Profile ID

The Messaging Profile ID is a UUID (unique identifier) that looks like this:
```
40001234-5678-90ab-cdef-1234567890ab
```

**Where to find it:**

**Method 1: Profile Details Page**
- After creating or clicking on a profile, you'll see the profile details page
- The ID is usually displayed:
  - At the top of the page near the profile name
  - In a section labeled "Profile ID" or "ID"
  - In the profile information/settings panel

**Method 2: From the URL**
- When viewing a messaging profile, check the browser URL
- It might look like: `https://portal.telnyx.com/#/app/messaging/messaging-profiles/40001234-5678-90ab-cdef-1234567890ab`
- The ID is the last part of the URL after `/messaging-profiles/`

**Method 3: Using the API**
- If you prefer, you can retrieve it via API:
```bash
curl -X GET "https://api.telnyx.com/v2/messaging_profiles" \
  -H "Authorization: Bearer YOUR_API_KEY"
```
- This returns a JSON response with all your profiles and their IDs

### Step 5: Assign a Phone Number to Your Profile

**Important:** You need at least one phone number assigned to your messaging profile to send SMS.

1. **Get a Phone Number** (if you don't have one):
   - Go to **"Numbers"** → **"Phone Numbers"** in the left sidebar
   - Click **"Buy Numbers"** or **"Search Numbers"**
   - Search for a number in your desired country/region
   - Select a number and purchase it (Telnyx offers free trial credits for testing)

2. **Assign the Number to Your Profile**:
   - Go to **"Numbers"** → **"Phone Numbers"**
   - Click on the phone number you want to use
   - Navigate to the **"Messaging"** tab
   - Find the **"Messaging Profile"** dropdown
   - Select your messaging profile from the list
   - Click **"Save"** or **"Update"**

### Step 6: Copy and Use the ID

1. **Copy the Messaging Profile ID** (the UUID you found in Step 4)

2. **Add it to your environment variables**:
   - Open your `.env.local` file in your project root
   - Add the following line:
   ```env
   TELNYX_MESSAGING_PROFILE_ID=40001234-5678-90ab-cdef-1234567890ab
   ```
   - Replace the example ID with your actual Messaging Profile ID
   - Make sure there are no spaces or quotes around the ID

3. **Restart your development server** if it's running:
   ```bash
   npm run dev
   ```

---

## Visual Guide (What to Look For)

### In the Telnyx Portal:

```
Left Sidebar Menu:
├── Dashboard
├── Numbers
│   └── Phone Numbers
├── Messaging          ← Click here
│   ├── Messaging Profiles  ← Then click here
│   ├── Short Codes
│   └── Alphanumeric Sender IDs
└── ...
```

### Messaging Profile ID Format:

The ID will look like one of these formats:
- `40001234-5678-90ab-cdef-1234567890ab` (most common)
- `40001234567890abcdef1234567890ab` (without hyphens, but hyphens are fine)
- It's always a long string of letters and numbers

---

## Troubleshooting

### "I can't find the Messaging Profiles option"
- Make sure you're logged into the Telnyx portal
- Check if your account has messaging features enabled
- Try refreshing the page or logging out and back in

### "I created a profile but can't find the ID"
- Check the profile details page (click on the profile name)
- Look in the URL when viewing the profile
- Try using the API method to retrieve it

### "I get an error when sending SMS"
- Make sure you've assigned at least one phone number to your messaging profile
- Verify the phone number is active and has messaging enabled
- Check that your API key has the correct permissions

### "Where do I get a phone number?"
- Go to **Numbers** → **Phone Numbers** → **Buy Numbers**
- Search by country, area code, or features
- Telnyx offers free trial credits for new accounts

---

## Alternative: Using Phone Number Directly

If you prefer not to use a Messaging Profile, you can use a phone number directly:

1. Get a phone number (see Step 5 above)
2. Copy the phone number in E.164 format (e.g., `+1234567890`)
3. Add to `.env.local`:
   ```env
   TELNYX_PHONE_NUMBER=+1234567890
   ```
4. **Note:** You should NOT set both `TELNYX_MESSAGING_PROFILE_ID` and `TELNYX_PHONE_NUMBER`. Use one or the other.

---

## Need More Help?

- **Telnyx Documentation**: [Setting up a Messaging Profile](https://support.telnyx.com/en/articles/3562059-setting-up-a-messaging-profile)
- **Telnyx Support**: [https://support.telnyx.com/](https://support.telnyx.com/)
- **API Documentation**: [Telnyx Messaging API](https://developers.telnyx.com/docs/api/v2/messaging)

---

## Quick Checklist

- [ ] Logged into Telnyx portal
- [ ] Navigated to Messaging → Messaging Profiles
- [ ] Created a new messaging profile (or using existing)
- [ ] Found and copied the Messaging Profile ID
- [ ] Purchased/assigned at least one phone number to the profile
- [ ] Added `TELNYX_MESSAGING_PROFILE_ID` to `.env.local`
- [ ] Added `TELNYX_API_KEY` to `.env.local`
- [ ] Restarted development server

Once all items are checked, you're ready to send SMS via Telnyx! 🎉



