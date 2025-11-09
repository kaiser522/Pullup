# QR Code Flow Documentation

## Overview
This document explains how riders can capture a driver's QR code and instantly access their public profile page.

## Complete Flow

### Step 1: Driver Generates QR Code
1. Driver logs into their account (`/driver/login`)
2. Driver navigates to the QR Code page (`/qr-code`)
3. System automatically generates a QR code containing the driver's public profile URL
4. URL Format: `{BASE_URL}/driver/{slug}-{driver-uuid}`
   - Example: `https://pullup.com/driver/john-doe-123e4567-e89b-12d3-a456-426614174000`
5. Driver can download the QR code as PNG or PDF
6. Driver prints/displays the QR code in their vehicle or location

### Step 2: Rider Scans QR Code
**No app installation required!** Modern smartphones have built-in QR code scanning.

**For iPhone (iOS 11+)**:
1. Open the built-in **Camera** app
2. Point camera at the driver's QR code
3. A notification banner appears at the top of the screen
4. Tap the notification to open the driver profile

**For Android**:
1. Open the built-in **Camera** app
2. Point camera at the driver's QR code
3. A notification or banner appears
4. Tap the notification to open the driver profile

**Alternative** (if built-in scanning doesn't work):
- Download a free QR code scanner app from App Store (iOS) or Google Play (Android)
- Popular options: "QR Code Reader" or "QR Scanner"

### Step 3: Access Driver Profile
1. URL opens in the rider's mobile browser
2. Browser navigates to: `/driver/{slug}-{driver-uuid}`
3. Middleware allows public access (no authentication required)
4. Server-side page extracts the driver UUID from the URL:
   - If URL is `/driver/{uuid}` → uses UUID directly
   - If URL is `/driver/{slug}-{uuid}` → extracts UUID from the slug format
5. System queries the database for driver information
6. Driver's public profile page loads with:
   - Driver name and photo
   - Vehicle photos
   - Rates (hourly, daily, flat routes)
   - Location
   - Payment methods
   - Contact information
   - Special deals/promotions

### Step 4: Rider Actions
Riders can:
- View driver's complete profile
- Call the driver directly
- Save driver to favorites (requires login)
- View vehicle details and rates
- See availability status

## Technical Details

### URL Generation
- **Location**: `src/lib/qr-code-utils.ts`
- **Function**: `QRCodeService.generateProfileUrl(driverId, driverName)`
- **Process**:
  1. Creates slug from driver name (lowercase, alphanumeric + hyphens only)
  2. Trims leading/trailing hyphens
  3. Falls back to 'driver' if slug is empty
  4. Combines: `{baseUrl}/driver/{slug}-{driverId}`

### URL Parsing
- **Location**: `src/app/(public)/driver/[id]/page.tsx`
- **Process**:
  1. Extracts UUID using multiple methods:
     - Direct UUID match (if entire string is UUID)
     - Pattern matching (finds UUID anywhere in string)
     - Last 36 characters extraction (fallback)
  2. Queries database using extracted UUID
  3. Returns 404 if UUID cannot be extracted

### Middleware Protection
- **Location**: `src/middleware.ts`
- **Public Access**: Driver profile routes are publicly accessible
- **Patterns Supported**:
  - `/driver/{uuid}` - Direct UUID access
  - `/driver/{slug}-{uuid}` - Slug format access

### Database Query
- **Table**: `drivers`
- **Fields Retrieved**: All driver fields including:
  - Profile information
  - Vehicle details
  - Rates and pricing
  - Location and availability
  - Contact information

## Edge Cases Handled

1. **Special Characters in Names**: 
   - Converted to hyphens, then collapsed
   - Example: "John O'Brien" → "john-obrien"

2. **Empty Slugs**: 
   - Fallback to "driver"
   - Example: "###" → "/driver/driver-{uuid}"

3. **Trailing Hyphens**: 
   - Trimmed before UUID concatenation
   - Prevents double hyphens

4. **Invalid UUID Format**: 
   - Returns 404 page
   - Logs error for debugging

## Testing the Flow

### Manual Testing Steps:
1. **As Driver**:
   - Login → Navigate to `/qr-code`
   - Verify QR code displays correctly
   - Download QR code (PNG or PDF)
   - Print or display QR code

2. **As Rider**:
   - Use phone camera to scan QR code
   - Verify URL opens correctly
   - Verify driver profile loads with all information
   - Test calling functionality
   - Test save driver functionality

3. **Direct URL Testing**:
   - Test UUID-only format: `/driver/{uuid}`
   - Test slug format: `/driver/{slug}-{uuid}`
   - Test invalid formats (should return 404)

## Environment Variables Required

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
# OR
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

If not set, defaults to `http://localhost:3000` (for development).

## Security Considerations

1. **Public Access**: Driver profiles are publicly accessible (by design)
2. **No Authentication Required**: Riders don't need to login to view profiles
3. **Data Privacy**: Only public profile information is displayed
4. **Contact Information**: Phone numbers are visible (intentional for ride booking)

## Future Enhancements

Potential improvements:
- QR code analytics (track scans)
- Deep linking for mobile apps
- Share profile functionality
- QR code expiration (if needed)
- Custom QR code designs

