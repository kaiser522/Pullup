import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DriverData {
  // Required fields
  id: string;
  phone: string;
  first_name: string; // first_name in DB
  last_name: string; // last_name in DB
  
  // Optional fields
  email?: string;
  vehicle_type?: string; // vehicle_type in DB
  hourly_rate?: number; // hourly_rate in DB (numeric)
  daily_rate?: number; // daily_rate in DB (numeric)
  min_hours?: number; // min_hours in DB (numeric)
  flexible_hours_from?: string; // flexible_hours_from in DB
  flexible_hours_to?: string; // flexible_hours_to in DB
  available_days?: string[] | null; // available_days in DB (jsonb)
  flat_route_specials?: Array<{
    id: string;
    from: string;
    to: string;
    cost: string;
  }> | null; // flat_route_specials in DB (jsonb)
  distance_rates?: Array<{
    id: string;
    name: string;
    distanceRange: string;
    price: string;
  }> | null; // distance_rates in DB (jsonb)
  payment_methods?: string | null; // payment_methods in DB (text)
  promotional_text?: string | null; // promotional_text in DB
  wheelchair_available?: boolean; // wheelchair availability flag
  luggage_available?: boolean; // luggage capacity flag
  offers_airport_runs?: boolean; // airport run availability flag
  airport_list?: string[] | null; // list of airports served
  profile_picture_url?: string | null; // profile_picture_url in DB
  vehicle_photo_urls?: string[] | null; // vehicle_photo_urls in DB (JSONB array, max 7)
  tlc_driver_license_url?: string | null; // tlc_driver_license_url in DB
  tlc_vehicle_license_url?: string | null; // tlc_vehicle_license_url in DB
  qr_code_url?: string | null; // qr_code_url in DB
  public_profile_url?: string | null; // public_profile_url in DB
  location?: string | null; // location in DB (text, optional)
  role?: string | null; // role in DB (varchar)
  verified?: boolean; // verified in DB (bool)
  active?: boolean; // active in DB (bool)
  trustap_link?: string | null; // trustap_link in DB (text, optional)
  show_trustap_badge?: boolean; // show_trustap_badge in DB (bool)
  createdAt?: string; // created_at in DB (timestamptz) - ISO string
  updatedAt?: string; // updated_at in DB (timestamptz) - ISO string
}

interface AuthenticatedDriver {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number | undefined;
  token_type: string;
  user: DriverData;
}
export interface UserState {
  phone: string;
  isPhoneVerified: boolean;
  otpSent: boolean;
  isAuthenticated: boolean;
  role: 'driver' | 'rider' | 'admin' | 'super_admin' | null;
  driver: DriverData | null;
  rider: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    verified: boolean;
    active: boolean;
  } | null;
  session: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    expires_at: number;
    token_type: string;
    user: {
      id: string;
      email?: string;
      [key: string]: unknown;
    };
  } | null;
  userData: {
    firstName: string;
    lastName: string;
    email: string;
    vehicleType: string;
    hourlyRate: string;
    dailyRate: string;
    flatRouteSpecials: string;
    distanceRates: string;
    promotionalText: string;
    profilePicture: File | null;
    vehiclePicture: File | null;
  } | null;
}

interface UserActions {
  setPhone: (phone: string) => void;
  setPhoneVerified: (verified: boolean) => void;
  setOtpSent: (sent: boolean) => void;
  setUserData: (data: UserState['userData']) => void;
  clearUserData: () => void;
  setAuthenticated: (authenticated: boolean) => void;
  setDriver: (driver: DriverData | null) => void;
  setSession: (session: UserState['session']) => void;
  setRole: (role: UserState['role']) => void;
  loginDriver: (authenticatedDriver: AuthenticatedDriver) => void;
  loginRider: (rider: UserState['rider'], session: UserState['session']) => void;
  logout: () => void;
  reset: () => void;
  restoreFromServer: (session: UserState['session'], role: UserState['role']) => void;
}

const initialState: UserState = {
  phone: '',
  isPhoneVerified: false,
  otpSent: false,
  isAuthenticated: false,
  role: null,
  driver: null,
  rider: null,
  session: null,
  userData: null,
};

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set) => ({
      ...initialState,
      
      setPhone: (phone: string) => set({ phone }),
      
      setPhoneVerified: (verified: boolean) => set({ isPhoneVerified: verified }),
      
      setOtpSent: (sent: boolean) => set({ otpSent: sent }),
      
      setUserData: (data: UserState['userData']) => set({ userData: data }),
      
      clearUserData: () => set({ userData: null }),
      
      setAuthenticated: (authenticated: boolean) => set({ isAuthenticated: authenticated }),
      
      setDriver: (driver: DriverData | null) => set({ driver }),
      
      setSession: (session: UserState['session']) => set({ session }),
      
      setRole: (role: UserState['role']) => set({ role }),
      
      loginDriver: (authenticatedDriver: AuthenticatedDriver) => set({ 
        isAuthenticated: true, 
        role: 'driver',
        driver: authenticatedDriver.user,
        session: {
          access_token: authenticatedDriver.access_token,
          refresh_token: authenticatedDriver.refresh_token,
          expires_in: authenticatedDriver.expires_in,
          expires_at: authenticatedDriver.expires_at || 0,
          token_type: authenticatedDriver.token_type,
          user: authenticatedDriver.user as unknown as { id: string; email?: string; [key: string]: unknown },
        }
      }),
      
      loginRider: (rider: UserState['rider'], session: UserState['session']) => set({
        isAuthenticated: true,
        role: 'rider',
        rider,
        session
      }),
      
      logout: () => set({ 
        isAuthenticated: false, 
        role: null,
        driver: null, 
        rider: null,
        session: null 
      }),
      
      restoreFromServer: (session: UserState['session'], role: UserState['role']) => set({
        isAuthenticated: true,
        session,
        role
      }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'user-store',
      // Persist authentication state and user data
      partialize: (state) => ({
        phone: state.phone,
        isPhoneVerified: state.isPhoneVerified,
        otpSent: state.otpSent,
        isAuthenticated: state.isAuthenticated,
        role: state.role,
        driver: state.driver,
        rider: state.rider,
        session: state.session,
      }),
    }
  )
);
