/**
 * OTP Store
 * Temporary in-memory storage for OTP codes with expiration
 * For production, consider using Redis or a database
 */

interface OTPEntry {
  otp: string;
  phoneNumber: string;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
}

class OTPStore {
  private store: Map<string, OTPEntry> = new Map();
  private readonly OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
  private readonly MAX_ATTEMPTS = 5;

  /**
   * Store an OTP for a phone number
   */
  set(phoneNumber: string, otp: string): void {
    const expiresAt = Date.now() + this.OTP_EXPIRY_MS;
    
    this.store.set(phoneNumber, {
      otp,
      phoneNumber,
      expiresAt,
      attempts: 0,
      maxAttempts: this.MAX_ATTEMPTS,
    });

    // Clean up expired entries periodically
    this.cleanup();
  }

  /**
   * Verify an OTP for a phone number
   */
  verify(phoneNumber: string, otp: string): boolean {
    const entry = this.store.get(phoneNumber);

    if (!entry) {
      return false;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.store.delete(phoneNumber);
      return false;
    }

    // Check if max attempts exceeded
    if (entry.attempts >= entry.maxAttempts) {
      this.store.delete(phoneNumber);
      return false;
    }

    // Increment attempts
    entry.attempts++;

    // Verify OTP
    if (entry.otp === otp) {
      // Remove OTP after successful verification
      this.store.delete(phoneNumber);
      return true;
    }

    // Update entry with new attempt count
    this.store.set(phoneNumber, entry);

    return false;
  }

  /**
   * Get remaining attempts for a phone number
   */
  getRemainingAttempts(phoneNumber: string): number {
    const entry = this.store.get(phoneNumber);
    if (!entry) {
      return 0;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(phoneNumber);
      return 0;
    }

    return entry.maxAttempts - entry.attempts;
  }

  /**
   * Check if OTP exists and is valid (not expired)
   */
  exists(phoneNumber: string): boolean {
    const entry = this.store.get(phoneNumber);
    if (!entry) {
      return false;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(phoneNumber);
      return false;
    }

    return true;
  }

  /**
   * Remove an OTP entry
   */
  delete(phoneNumber: string): void {
    this.store.delete(phoneNumber);
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [phoneNumber, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(phoneNumber);
      }
    }
  }

  /**
   * Clear all entries (useful for testing)
   */
  clear(): void {
    this.store.clear();
  }
}

// Export singleton instance
export const otpStore = new OTPStore();

