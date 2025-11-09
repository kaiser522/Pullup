# Pull-Up Project Restructure Documentation

## Overview

This document outlines the complete restructure of the Pull-Up project to implement a proper role-based authentication workflow with OTP-based phone verification, QR code generation, and public driver profiles.

## New Workflow

### 1. Landing Page (`/`)
- Shows two options: "I'm a Driver" and "I'm a Rider"
- Each option redirects to phone verification with role parameter

### 2. Phone Verification (`/phone-verification?role=driver|rider`)
- Common page for both drivers and riders
- Phone number input and OTP verification
- Fully integrated with Telnyx SMS API for OTP verification

### 3. Role-Based Signup
- **Driver Signup** (`/driver-signup`): Complete driver profile with vehicle info, rates, etc.
- **Rider Signup** (`/rider-signup`): Basic rider profile with name, email, phone

### 4. Role-Based Login
- **Driver Login** (`/driver/login`): Access to driver dashboard and QR code
- **Rider Login** (`/rider/login`): Access to rider dashboard

### 5. QR Code Generation
- Automatically generated for drivers upon signup
- Links to public driver profile (`/driver/[id]`)

## Database Schema Updates

### New Tables
```sql
-- Riders table
CREATE TABLE public.riders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(20) DEFAULT 'rider',
    verified BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profiles table for unified user management
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'driver', 'rider')),
    verified BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Updated Drivers Table
```sql
-- Added fields to drivers table
ALTER TABLE public.drivers ADD COLUMN role VARCHAR(20) DEFAULT 'driver';
ALTER TABLE public.drivers ADD COLUMN qr_code_url TEXT;
ALTER TABLE public.drivers ADD COLUMN public_profile_url TEXT;
```

## Project Structure

```
src/
├── app/
│   ├── (public)/                    # Public routes
│   │   ├── page.tsx                # Landing page with role selection
│   │   ├── phone-verification/    # OTP verification
│   │   ├── driver-signup/         # Driver registration
│   │   └── rider-signup/           # Rider registration
│   ├── (auth)/                     # Authentication routes
│   │   ├── driver/login/           # Driver login
│   │   └── rider/login/            # Rider login
│   ├── (driver)/                   # Driver protected routes
│   │   ├── dashboard/              # Driver dashboard
│   │   └── [id]/                   # Public driver profiles
│   ├── (rider)/                    # Rider protected routes
│   │   └── dashboard/               # Rider dashboard
│   ├── (admin)/                    # Admin protected routes
│   │   └── dashboard/               # Admin dashboard
│   ├── api/                        # API routes
│   │   ├── drivers/
│   │   │   ├── signup/             # Driver registration API
│   │   │   └── login/               # Driver login API
│   │   ├── riders/
│   │   │   ├── signup/             # Rider registration API
│   │   │   └── login/               # Rider login API
│   │   └── qr-code/                 # QR code generation
│   └── middleware.ts               # Route protection
├── components/                      # Reusable components
├── lib/
│   ├── store.ts                    # Zustand store with role management
│   ├── supabase-server.ts          # Server-side Supabase client
│   └── qr-code-utils.ts            # QR code utilities
└── models/                         # TypeScript interfaces
```

## Key Features Implemented

### 1. Role-Based Authentication
- **Admin**: Full system access
- **Driver**: Profile management, QR code generation, public profile
- **Rider**: Driver discovery, booking management

### 2. Phone Verification Flow
- OTP-based verification (integrated with Telnyx)
- Role-based redirection after verification
- Session persistence with Zustand store

### 3. QR Code Generation
- Automatic QR code generation for drivers
- Links to public driver profiles
- Stored in database for easy access

### 4. Public Driver Profiles
- Accessible via `/driver/[id]` routes
- No authentication required
- Complete driver information display

### 5. Route Protection
- Middleware-based protection
- Role-based access control
- Automatic redirects for unauthorized access

## API Endpoints

### Driver APIs
- `POST /api/drivers/signup` - Driver registration with QR generation
- `POST /api/drivers/login` - Driver authentication

### Rider APIs
- `POST /api/riders/signup` - Rider registration
- `POST /api/riders/login` - Rider authentication

### QR Code APIs
- `GET /api/qr-code` - Generate QR codes
- `GET /driver/[id]` - Public driver profiles

## State Management

### Zustand Store Updates
```typescript
interface UserState {
  phone: string;
  isPhoneVerified: boolean;
  otpSent: boolean;
  isAuthenticated: boolean;
  role: 'driver' | 'rider' | 'admin' | null;
  driver: DriverData | null;
  rider: RiderData | null;
  session: Session | null;
  userData: UserData | null;
}
```

## Environment Variables Required

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=your_site_url
```

## Next Steps for Production

### 1. Telnyx Integration ✅
- ✅ OTP sending via Telnyx SMS API
- ✅ SMS verification for phone numbers
- ✅ OTP verification with rate limiting

### 2. Enhanced Security
- Implement proper role-based access control
- Add rate limiting for API endpoints
- Enhanced session management

### 3. Additional Features
- Driver-rider matching system
- Booking management
- Payment integration
- Real-time notifications

### 4. Testing
- Unit tests for components
- Integration tests for APIs
- E2E tests for user flows

## Migration Instructions

1. **Run Database Migrations**
   ```bash
   npx supabase db push
   ```

2. **Update Environment Variables**
   - Add `NEXT_PUBLIC_SITE_URL` to your environment

3. **Install Dependencies**
   ```bash
   npm install qrcode @types/qrcode
   ```

4. **Test the Workflow**
   - Test driver signup flow
   - Test rider signup flow
   - Test QR code generation
   - Test public driver profiles

## Best Practices Implemented

1. **TypeScript**: Full type safety across the application
2. **Next.js App Router**: Modern routing with proper structure
3. **Supabase Auth**: Secure authentication with session management
4. **Role-Based Access**: Proper separation of concerns
5. **Public Profiles**: SEO-friendly driver profiles
6. **QR Code Integration**: Automatic generation and storage
7. **Middleware Protection**: Route-level security
8. **State Management**: Persistent user state with Zustand

This restructure provides a solid foundation for a production-ready ride-sharing platform with proper authentication, role management, and user experience.
