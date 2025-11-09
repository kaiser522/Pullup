import { supabase } from '../lib/supabase';

// Database service functions using Supabase directly
export class DatabaseService {
  // User operations
  static async createUser(userData: {
    name: string;
    email: string;
    password: string;
  }) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error) throw error;
    return data;
  }

  // Driver operations
  static async createDriver(driverData: {
    userId: string;
    phone: string;
    borough: string;
    vehicleType: string;
    rates: string;
    paymentApps: string[];
    accessibility: boolean;
    languages: string[];
    airportBadge: boolean;
    promoText?: string;
    address?: string;
  }) {
    const { data, error } = await supabase
      .from('drivers')
      .insert([driverData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getDriverById(id: string) {
    const { data, error } = await supabase
      .from('drivers')
      .select(`
        *,
        user:users(*)
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getDriverByUserId(userId: string) {
    const { data, error } = await supabase
      .from('drivers')
      .select(`
        *,
        user:users(*)
      `)
      .eq('userId', userId)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async updateDriver(id: string, updates: Partial<{
    phone: string;
    borough: string;
    vehicleType: string;
    rates: string;
    paymentApps: string[];
    accessibility: boolean;
    languages: string[];
    airportBadge: boolean;
    promoText: string;
    address: string;
    verified: boolean;
    active: boolean;
    status: string;
  }>) {
    const { data, error } = await supabase
      .from('drivers')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Driver Location operations
  static async createDriverLocation(locationData: {
    driverId: string;
    latitude: number;
    longitude: number;
  }) {
    const { data, error } = await supabase
      .from('driver_locations')
      .insert([locationData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getDriverLocations(driverId: string) {
    const { data, error } = await supabase
      .from('driver_locations')
      .select('*')
      .eq('driverId', driverId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Driver Images operations
  static async createDriverImage(imageData: {
    driverId: string;
    imageUrl: string;
  }) {
    const { data, error } = await supabase
      .from('driver_images')
      .insert([imageData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getDriverImages(driverId: string) {
    const { data, error } = await supabase
      .from('driver_images')
      .select('*')
      .eq('driverId', driverId)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  static async deleteDriverImage(id: string) {
    const { data, error } = await supabase
      .from('driver_images')
      .delete()
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
}

// Export individual service methods for convenience
export const Users = {
  create: DatabaseService.createUser,
  getById: DatabaseService.getUserById,
  getByEmail: DatabaseService.getUserByEmail,
};

export const Drivers = {
  create: DatabaseService.createDriver,
  getById: DatabaseService.getDriverById,
  getByUserId: DatabaseService.getDriverByUserId,
  update: DatabaseService.updateDriver,
};

export const DriverLocations = {
  create: DatabaseService.createDriverLocation,
  getByDriverId: DatabaseService.getDriverLocations,
};

export const DriverImages = {
  create: DatabaseService.createDriverImage,
  getByDriverId: DatabaseService.getDriverImages,
  delete: DatabaseService.deleteDriverImage,
};

// Export the main service class
export default DatabaseService;