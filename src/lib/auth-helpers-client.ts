import { supabase } from './supabase';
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

// Client-side version for use in client components
export async function getUserRoleClient(userId: string): Promise<string | null> {
  return getUserRole(supabase, userId);
}
