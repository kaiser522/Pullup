export interface DriverSignupData {
  firstName: string
  lastName: string
  email: string
  vehicleType: string
  hourlyRate: string
  dailyRate: string
  flatRouteSpecials?: string
  promotionalText?: string
  profilePicture?: string
  vehiclePicture?: string
}

export interface DriverProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  vehicleType: string
  hourlyRate: number
  dailyRate: number
  flatRouteSpecials?: string
  promotionalText?: string
  profilePicture?: string
  vehiclePicture?: string
  verified: boolean
  active: boolean
  status: string
  createdAt: string
  updatedAt: string
}

export class DriverService {
  static async signup(data: DriverSignupData) {
    const response = await fetch('/api/drivers/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    
    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.error || 'Signup failed')
    }
    
    return result
  }
  
  static async getProfile(): Promise<DriverProfile> {
    const response = await fetch('/api/drivers/profile', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.error || 'Failed to fetch profile')
    }
    
    return result.data
  }
  
  static async updateProfile(data: Partial<DriverProfile>) {
    const response = await fetch('/api/drivers/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    
    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.error || 'Profile update failed')
    }
    
    return result
  }
}
