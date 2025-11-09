import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Helper function to get user role from database
async function getUserRole(supabase: ReturnType<typeof createServerClient>, userId: string): Promise<string | null> {
  try {
    // Check if user is an admin
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (adminUser) {
      return adminUser.role || 'admin';
    }

    // Check if user is a driver (drivers.id = auth.users.id based on login route)
    const { data: driver } = await supabase
      .from('drivers')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (driver) {
      return 'driver';
    }

    // Check if user is a rider (riders.user_id = auth.users.id)
    const { data: rider } = await supabase
      .from('riders')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (rider) {
      return 'rider';
    }

    return null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // This will refresh session if expired - required for Server Components
  const { data: { user } } = await supabase.auth.getUser()
  
  // Get user role if authenticated
  let userRole: string | null = null;
  if (user) {
    userRole = await getUserRole(supabase, user.id);
  }

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/phone-input',
    '/phone-verification',
    '/driver-signup',
    '/rider-signup',
  ];

  // Check if current path is public
  // Allow driver profiles with UUID format or slug format (e.g., /driver/john-doe-uuid)
  // UUID pattern: /driver/{uuid} where uuid is 36 characters with hyphens
  const driverProfilePattern = /^\/driver\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const driverSlugPattern = /^\/driver\/[a-z0-9-]+-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  
  const isPublicRoute = publicRoutes.some(route => 
    request.nextUrl.pathname === route || 
    (request.nextUrl.pathname.startsWith('/driver/') && 
     (driverProfilePattern.test(request.nextUrl.pathname) || 
      driverSlugPattern.test(request.nextUrl.pathname)))
  );
  
  // Allow all /driver/* routes in public group (they're handled by the route itself)
  if (request.nextUrl.pathname.startsWith('/driver/') && 
      (driverProfilePattern.test(request.nextUrl.pathname) || 
       driverSlugPattern.test(request.nextUrl.pathname))) {
    return supabaseResponse;
  }

  // Allow public routes
  if (isPublicRoute) {
    return supabaseResponse;
  }

  // Handle admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Allow access to login page for unauthenticated users
    if (request.nextUrl.pathname === '/admin/login') {
      // Always allow access to login page, don't redirect automatically
      // Let the login page handle authentication logic
      return supabaseResponse
    }

    // Handle exact /admin path - always redirect to login first
    if (request.nextUrl.pathname === '/admin') {
      console.log('Middleware: Redirecting /admin to /admin/login')
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // For all other admin routes, require authentication and admin role
    if (!user) {
      console.log('Middleware: No user, redirecting to admin login')
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // Check if user has admin role
    if (userRole !== 'admin' && userRole !== 'super_admin') {
      console.log('Middleware: User is not admin, redirecting to home')
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Handle driver routes
  if (request.nextUrl.pathname.startsWith('/driver')) {
    // Allow access to login page for unauthenticated users
    if (request.nextUrl.pathname === '/driver/login') {
      if (user) {
        // User is authenticated, redirect to QR code page
        return NextResponse.redirect(new URL('/qr-code', request.url))
      }
      return supabaseResponse
    }

    // Allow public driver profiles (driver/[id] or driver/[slug-id]) - these are now in (public) route group
    const driverProfilePattern = /^\/driver\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const driverSlugPattern = /^\/driver\/[a-z0-9-]+-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    
    if (driverProfilePattern.test(request.nextUrl.pathname) || 
        driverSlugPattern.test(request.nextUrl.pathname)) {
      return supabaseResponse
    }

    // Specific driver routes that require authentication
    const driverRoutes = [
      '/driver/profile',
      '/driver/favorites',
      '/driver/dashboard',
    ];

    // Check if the current path is a driver route that requires authentication
    const isDriverRoute = driverRoutes.some(route => 
      request.nextUrl.pathname === route || 
      request.nextUrl.pathname.startsWith('/driver/')
    );

    // For all driver routes (except login and public profiles), require authentication and driver role
    if (isDriverRoute) {
      if (!user) {
        console.log('Middleware: No user for', request.nextUrl.pathname, ', redirecting to driver login')
        return NextResponse.redirect(new URL('/driver/login', request.url))
      }
      
      // Check if user has driver role
      if (userRole !== 'driver') {
        console.log('Middleware: User is not a driver, redirecting to home. User role:', userRole)
        return NextResponse.redirect(new URL('/', request.url))
      }
      
      // User is authenticated and has driver role, allow access to driver routes
      return supabaseResponse
    }
  }

  // Handle QR code route (driver-specific but at root level)
  if (request.nextUrl.pathname === '/qr-code') {
    if (!user) {
      console.log('Middleware: No user, redirecting to driver login')
      return NextResponse.redirect(new URL('/driver/login', request.url))
    }
    
    // Check if user has driver role
    if (userRole !== 'driver') {
      console.log('Middleware: User is not a driver for QR code, redirecting to home. User role:', userRole)
      return NextResponse.redirect(new URL('/', request.url))
    }
    
    // User is authenticated and has driver role, allow access to QR code page
    return supabaseResponse
  }

  // Handle rider routes
  if (request.nextUrl.pathname.startsWith('/rider')) {
    // Allow access to login page for unauthenticated users
    if (request.nextUrl.pathname === '/rider/login') {
      if (user) {
        // User is authenticated, redirect to dashboard
        return NextResponse.redirect(new URL('/rider/dashboard', request.url))
      }
      return supabaseResponse
    }

    // Specific rider routes that require authentication
    const riderRoutes = [
      '/rider/rider-post',
      '/rider/profile',
      '/rider/favorites',
      '/rider/history',
      '/rider/dashboard',
    ];

    // Check if the current path is a rider route
    const isRiderRoute = riderRoutes.some(route => 
      request.nextUrl.pathname === route || 
      request.nextUrl.pathname.startsWith('/rider/')
    );

    // For all rider routes, require authentication and rider role
    if (isRiderRoute) {
      if (!user) {
        console.log('Middleware: No user for', request.nextUrl.pathname, ', redirecting to rider login')
        return NextResponse.redirect(new URL('/rider/login', request.url))
      }
      
      // Check if user has rider role
      if (userRole !== 'rider') {
        console.log('Middleware: User is not a rider, redirecting to home. User role:', userRole)
        return NextResponse.redirect(new URL('/', request.url))
      }
      
      // User is authenticated and has rider role, allow access to rider routes
      return supabaseResponse
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
