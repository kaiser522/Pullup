"use client";
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUserStore } from '@/lib/store';
import { createClient } from '@supabase/supabase-js';
import { getUserRoleClient } from '@/lib/auth-helpers-client';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: 'driver' | 'rider' | 'admin';
  fallbackUrl?: string;
  loadingComponent?: React.ReactNode;
}

export default function AuthGuard({ 
  children, 
  requiredRole, 
  fallbackUrl = '/',
  loadingComponent 
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, role, session, setSession, setAuthenticated, setRole, restoreFromServer } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isServerAuthenticated, setIsServerAuthenticated] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);

  // Handle redirects in useEffect to avoid render-time side effects
  useEffect(() => {
    if (shouldRedirect && pathname !== fallbackUrl) {
      router.push(fallbackUrl);
      setShouldRedirect(false);
    }
  }, [shouldRedirect, pathname, fallbackUrl, router]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Create Supabase client
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        // Check server-side session
        const { data: { session: serverSession }, error } = await supabase.auth.getSession();
        console.log('serverSession', serverSession);
        if (error) {
          console.error('Auth check error:', error);
          setIsServerAuthenticated(false);
          setIsLoading(false);
          return;
        }

        if (serverSession) {
          // User has valid server session
          setIsServerAuthenticated(true);
          
          // Update Zustand store with server session data
          if (!isAuthenticated || !session) {
            const sessionData = {
              access_token: serverSession.access_token,
              refresh_token: serverSession.refresh_token,
              expires_in: serverSession.expires_in,
              expires_at: serverSession.expires_at || 0,
              token_type: serverSession.token_type,
              user: {
                email: serverSession.user.email || '',
                ...serverSession.user,
                id: serverSession.user.id
              }
            };
            
            // Get user role from appropriate table
            let userRole = null;
            try {
              userRole = await getUserRoleClient(serverSession.user.id);
            } catch (roleError) {
              console.error('Role fetch error:', roleError);
            }
            
            restoreFromServer(sessionData, userRole as "driver" | "rider" | "admin" | null);
          }

          // Check role if required
          if (requiredRole) {
            // If we don't have role in store, fetch it from server
            if (!role) {
              try {
                const userRole = await getUserRoleClient(serverSession.user.id);

                if (userRole === requiredRole) {
                  setRole(userRole);
                } else {
                  // User doesn't have required role
                  setShouldRedirect(true);
                  return;
                }
              } catch (roleError) {
                console.error('Role check error:', roleError);
                setShouldRedirect(true);
                return;
              }
            } else if (role !== requiredRole) {
              // User has wrong role
              setShouldRedirect(true);
              return;
            }
          }
        } else {
          // No server session
          setIsServerAuthenticated(false);
          if (isAuthenticated) {
            // Clear invalid client state
            setAuthenticated(false);
            setSession(null);
            setRole(null);
          }
        }
      } catch (error) {
        console.error('Auth guard error:', error);
        setIsServerAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [isAuthenticated, role, session, setSession, setAuthenticated, setRole, restoreFromServer, requiredRole, router, fallbackUrl]);

  // Show loading state
  if (isLoading) {
    return loadingComponent || (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Check authentication
  if (!isServerAuthenticated) {
    // Only redirect if not already on the fallback URL to prevent infinite loops
    if (pathname !== fallbackUrl) {
      setShouldRedirect(true);
    }
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Redirecting to login...</p>
          </div>
        </div>
      </div>
    );
  }

  // Check role if required
  if (requiredRole && role !== requiredRole) {
    // Only redirect if not already on the fallback URL to prevent infinite loops
    if (pathname !== fallbackUrl) {
      setShouldRedirect(true);
    }
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Access denied. Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
