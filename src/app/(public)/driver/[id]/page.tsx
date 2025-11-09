import React from 'react';
import { createPageSupabaseClient } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import DriverPublicProfile from '@/components/public/driver/DriverPublicProfile';

interface DriverProfileProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DriverProfilePage({ params }: DriverProfileProps) {
  const supabase = createPageSupabaseClient();
  
  // Await params before accessing its properties
  const { id } = await params;
  
  // Extract driver ID from slug format (e.g., "john-doe-123e4567-e89b-12d3-a456-426614174000")
  // or handle direct UUID format
  let driverId: string | null = null;
  
  // UUID pattern: 8-4-4-4-12 hex digits with hyphens (36 chars total)
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  
  // Method 1: Check if the entire string is a UUID (direct access)
  if (uuidPattern.test(id)) {
    driverId = id;
  } else {
    // Method 2: Try to find UUID pattern anywhere in the string (slug format)
    // This handles cases like "john-doe-123e4567-e89b-12d3-a456-426614174000"
    const uuidMatch = id.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    if (uuidMatch) {
      driverId = uuidMatch[0];
    } else if (id.includes('-') && id.length >= 36) {
      // Method 3: Try extracting last 36 characters as UUID (fallback)
      // UUID is always 36 characters (including hyphens)
      const possibleUuid = id.slice(-36);
      if (uuidPattern.test(possibleUuid)) {
        driverId = possibleUuid;
      }
    }
  }
  
  // If we couldn't extract a valid UUID, return 404
  if (!driverId) {
    console.error('Invalid driver ID format:', id);
    notFound();
  }
  
  // Query driver - don't filter by active status for public profiles
  // The component will show availability status based on active field
  const { data: driver, error } = await supabase
    .from('drivers')
    .select('*')
    .eq('id', driverId)
    .maybeSingle();

  if (error) {
    console.error('Driver profile query error:', error);
    console.error('Driver ID searched:', driverId);
    console.error('Original ID param:', id);
    notFound();
  }

  if (!driver) {
    console.error('Driver not found');
    console.error('Driver ID searched:', driverId);
    console.error('Original ID param:', id);
    notFound();
  }

  return <DriverPublicProfile driver={driver} />;
}

