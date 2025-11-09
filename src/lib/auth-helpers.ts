import { createServerSupabaseClient } from './supabase-server';
import { redirect } from 'next/navigation';
import { SupabaseClient } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string;
  role?: string;
}

export async function getUserRole(supabase: SupabaseClient, userId: string): Promise<string | null> {
  try {
    // Check if user is an admin
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('role')
      .eq('id', userId)
      .single();

    if (adminUser) {
      return adminUser.role || 'admin';
    }

    // Check if user is a driver
    const { data: driver } = await supabase
      .from('drivers')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (driver) {
      return driver.role || 'driver';
    }

    // Check if user is a rider
    const { data: rider } = await supabase
      .from('riders')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (rider) {
      return rider.role || 'rider';
    }

    return null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }

}

export async function getServerSession(): Promise<AuthUser | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error || !session) {
      return null;
    }

    // Get user role from appropriate table
    const role = await getUserRole(supabase, session.user.id);

    return {
      id: session.user.id,
      email: session.user.email || '',
      role: role || undefined
    };
  } catch (error) {
    console.error('Server session error:', error);
    return null;
  }
}

export async function requireAuth(requiredRole?: string): Promise<AuthUser> {
  const user = await getServerSession();
  
  if (!user) {
    redirect('/');
  }

  if (requiredRole && user.role !== requiredRole) {
    redirect('/');
  }

  return user;
}

export async function requireDriverAuth(): Promise<AuthUser> {
  return requireAuth('driver');
}

export async function requireRiderAuth(): Promise<AuthUser> {
  return requireAuth('rider');
}

export async function requireAdminAuth(): Promise<AuthUser> {
  return requireAuth('admin');
}

