"use client";
import React from "react";
import Button from "@/components/ui/global/Button";
import Dropdown from "@/components/ui/form/Dropdown";
import { FiEdit } from "react-icons/fi";

interface AvailabilitySectionProps {
  flexibleHoursFrom: string;
  flexibleHoursTo: string;
  availableDays: string[];
  wheelchairAvailable: boolean;
  luggageAvailable: boolean;
  isEditing: boolean;
  isSaving: boolean;
  onFlexibleHoursFromChange: (value: string) => void;
  onFlexibleHoursToChange: (value: string) => void;
  onAvailableDaysChange: (days: string[]) => void;
  onWheelchairToggle: (value: boolean) => void;
  onLuggageToggle: (value: boolean) => void;
  onEditClick: () => void;
  onSave: () => void;
  onCancel: () => void;
}

const AmenityToggle: React.FC<{
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}> = ({ label, value, onChange }) => {
  return (
    <div className="flex items-center justify-between rounded-lg border border-borderColor bg-background2 px-3 py-2.5">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          value ? "bg-primary" : "bg-borderColor"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            value ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
};

const AvailabilitySection: React.FC<AvailabilitySectionProps> = ({
  flexibleHoursFrom,
  flexibleHoursTo,
  availableDays,
  wheelchairAvailable,
  luggageAvailable,
  isEditing,
  isSaving,
  onFlexibleHoursFromChange,
  onFlexibleHoursToChange,
  onAvailableDaysChange,
  onWheelchairToggle,
  onLuggageToggle,
  onEditClick,
  onSave,
  onCancel,
}) => {
  // Generate time options for dropdowns (every 30 minutes from 6 AM to 11 PM)
  const timeOptions: { value: string; label: string }[] = [];
  for (let hour = 6; hour <= 23; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time24 = `${hour.toString().padStart(2, "0")}:${minute
        .toString()
        .padStart(2, "0")}`;
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      const period = hour >= 12 ? "PM" : "AM";
      const time12 = `${displayHour}:${minute
        .toString()
        .padStart(2, "0")} ${period}`;

      timeOptions.push({
        value: time24,
        label: time12,
      });
    }
  }

  const dayOptions = [
    { value: "sunday", label: "S" },
    { value: "monday", label: "M" },
    { value: "tuesday", label: "T" },
    { value: "wednesday", label: "W" },
    { value: "thursday", label: "T" },
    { value: "friday", label: "F" },
    { value: "saturday", label: "S" },
  ];

  // Format time for display (convert 24h to 12h)
  const formatTime = (time24: string) => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":").map(Number);
    let displayHour: number;
    if (hours === 0) {
      displayHour = 12;
    } else if (hours === 12) {
      displayHour = 12;
    } else if (hours > 12) {
      displayHour = hours - 12;
    } else {
      displayHour = hours;
    }
    const period = hours >= 12 ? "PM" : "AM";
    return `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  // Format days for display
  const formatDays = (days: string[]) => {
    if (!days || days.length === 0) return "—";
    
    // Filter out "no available" to check if there are actual days
    const actualDays = days.filter((day) => day !== "no available");
    
    // If no actual days, show "No available"
    if (actualDays.length === 0) return "No available";
    
    const dayLabels: Record<string, string> = {
      sunday: "Sun",
      monday: "Mon",
      tuesday: "Tue",
      wednesday: "Wed",
      thursday: "Thu",
      friday: "Fri",
      saturday: "Sat",
    };
    
    // Return formatted actual days (ignoring "no available")
    return actualDays.map((day) => dayLabels[day] || day).join(", ");
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-text-label">Availability</h3>
        {!isEditing && (
          <button
            type="button"
            onClick={onEditClick}
            className="p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded transition-colors"
            title="Edit"
          >
            <FiEdit className="w-4 h-4 text-[#E5E5E5]" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {/* Flexible Hours */}
          <div>
            <label className="text-xs text-text-label font-medium mb-[7px] block">
              Flexible Hours (optional)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Dropdown
                id="flexibleHoursFrom"
                label=""
                isLable={false}
                options={timeOptions}
                placeholder="Start time"
                value={flexibleHoursFrom}
                onChange={onFlexibleHoursFromChange}
              />
              <Dropdown
                id="flexibleHoursTo"
                label=""
                isLable={false}
                options={timeOptions}
                placeholder="End time"
                value={flexibleHoursTo}
                onChange={onFlexibleHoursToChange}
              />
            </div>
          </div>

          {/* Available Days */}
          <div>
            <label className="text-xs text-text-label font-medium mb-2 block">
              Days Offered (optional)
            </label>
            <div className="grid grid-cols-7 gap-2">
              {dayOptions.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => {
                    let newDays: string[];
                    if (availableDays?.includes(day.value)) {
                      // Removing the day
                      newDays = availableDays.filter((d) => d !== day.value);
                    } else {
                      // Adding the day - remove "no available" if it exists
                      const daysWithoutNoAvailable = (availableDays || []).filter(
                        (d) => d !== "no available"
                      );
                      newDays = [...daysWithoutNoAvailable, day.value];
                    }
                    // If no days left, add "no available"
                    if (newDays.length === 0) {
                      newDays = ["no available"];
                    }
                    onAvailableDaysChange(newDays);
                  }}
                  className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium transition-colors ${
                    availableDays?.includes(day.value)
                      ? "bg-primary text-white border-primary"
                      : "bg-background2 border-borderColor text-text-label hover:border-primary"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="text-xs text-text-label font-medium mb-2 block">
              Amenities
            </label>
            <div className="grid grid-cols-1 gap-3">
              <AmenityToggle
                label="Wheelchair Accessible"
                value={wheelchairAvailable}
                onChange={onWheelchairToggle}
              />
              <AmenityToggle
                label="Luggage Friendly"
                value={luggageAvailable}
                onChange={onLuggageToggle}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 mt-4">
            <Button
              variant="secondary"
              onClick={onCancel}
              className="!px-4 !py-2 !w-20"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={onSave}
              disabled={isSaving}
              className="!px-4 !py-2 !w-20"
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="">
          {/* Flexible Hours Display */}
          <div className="flex items-center gap-2 border-b border-borderColor py-3.5">
            <label className="text-xs text-text-label font-medium">
              Flexible Hours:
            </label>
            <div className="flex-1">
              {flexibleHoursFrom && flexibleHoursTo ? (
                <span className="text-sm text-text-primary">
                  {formatTime(flexibleHoursFrom)} - {formatTime(flexibleHoursTo)}
                </span>
              ) : (
                <span className="text-sm text-text-primary">—</span>
              )}
            </div>
          </div>

          {/* Available Days Display */}
          <div className="flex items-center gap-2 border-b border-borderColor py-3.5">
            <label className="text-xs text-text-label font-medium">
              Days Offered:
            </label>
            <div className="flex-1">
              <span className="text-sm text-text-primary">
                {formatDays(availableDays || [])}
              </span>
            </div>
          </div>

          {/* Amenities Display */}
          <div className="flex items-center gap-2 border-b border-borderColor py-3.5">
            <label className="text-xs text-text-label font-medium">
              Wheelchair Accessible:
            </label>
            <div className="flex-1">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  wheelchairAvailable
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {wheelchairAvailable ? "Available" : "Unavailable"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 py-3.5">
            <label className="text-xs text-text-label font-medium">
              Luggage Friendly:
            </label>
            <div className="flex-1">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  luggageAvailable
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {luggageAvailable ? "Available" : "Unavailable"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailabilitySection;

