"use client";
import React, { useState } from "react";
import { toast } from "sonner";

interface LocationFieldProps {
  location: string;
  isEditing?: boolean;
  onLocationChange: (location: string) => void;
}

const LocationField: React.FC<LocationFieldProps> = ({
  location,
  isEditing,
  onLocationChange,
}) => {
  const [locationLoading, setLocationLoading] = useState(false);

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();
          const locationName = data.locality || data.city || data.principalSubdivision || "Unknown Location";
          onLocationChange(locationName);
          toast.success("Location updated successfully");
        } catch (error) {
          console.error("Error getting location:", error);
          toast.error("Failed to get location");
          onLocationChange("Location unavailable");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        toast.error("Failed to get location. Please check your browser permissions.");
        setLocationLoading(false);
      }
    );
  };

  return (
    <div className="border-y border-borderColor py-3.5">
      <div className="flex items-center justify-between">
        <label className="text-xs text-text-label font-medium">Location:</label>
        <div className="flex-1 flex items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-primary min-w-[150px] text-right">
              {location || "No location set"}
            </span>
            <button
              type="button"
              onClick={getUserLocation}
              disabled={locationLoading}
              className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary hover:text-white rounded-sm border border-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {locationLoading ? (
                <>
                  <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  <span>Getting...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span>Update Location</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationField;
