export interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  profile_picture_url?: string | null;
  verified: boolean;
  hourly_rate?: number | null;
  daily_rate?: number | null;
  min_hours?: number | null;
  flexible_hours_from?: string | null;
  flexible_hours_to?: string | null;
  vehicle_photo_urls?: string[] | null;
  vehicle_type?: string | null;
  location?: string | null;
  flat_route_specials?: Array<{
    id?: string;
    from: string;
    to: string;
    cost: string;
  }> | null;
  distance_rates?: Array<{
    id: string;
    name: string;
    distanceRange: string;
    price: string;
  }> | null;
  promotional_text?: string | null;
  payment_methods?: string | null;
  wheelchair_available?: boolean | null;
  luggage_available?: boolean | null;
  offers_airport_runs?: boolean | null;
  airport_list?: string[] | null;
}

export interface RiderPost {
  id: string;
  pickupLocation: string;
  destination: string;
  rideType: string;
  rideTime: string;
  phoneNumber: string;
  notes?: string;
  user: string;
  passengers: number | null;
  budget: number | null;
  createdAt?: string;
  userId?: string;
  isOwnPost?: boolean;
}


