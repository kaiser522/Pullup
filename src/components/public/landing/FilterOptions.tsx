"use client";

import React from "react";
import { PiAirplaneTakeoffFill } from "react-icons/pi";

interface FilterOptionsProps {
  // Airport filter props
  selectedAirports: string[];
  showAirportDropdown: boolean;
  onToggleAirportDropdown: () => void;
  onToggleAirportSelection: (airportValue: string) => void;
  onClearAirportSelection: () => void;
  airports: Array<{ value: string; label: string }>;

  // Location filter props
  selectedLocations: string[];
  userLocation: string;
  showLocationDropdown: boolean;
  locationLoading: boolean;
  onToggleLocationDropdown: () => void;
  onToggleLocationSelection: (areaValue: string) => void;
  onClearLocationSelection: () => void;
  onGetUserLocation: () => void;
  nycAreas: Array<{ value: string; label: string }>;

  // Vehicle filter props
  selectedVehicles: string[];
  showVehicleDropdown: boolean;
  onToggleVehicleDropdown: () => void;
  onToggleVehicleSelection: (vehicleValue: string) => void;
  onClearVehicleSelection: () => void;
  vehicleTypes: Array<{ value: string; label: string }>;
}

const FilterOptions: React.FC<FilterOptionsProps> = ({
  selectedAirports,
  showAirportDropdown,
  onToggleAirportDropdown,
  onToggleAirportSelection,
  onClearAirportSelection,
  airports,
  selectedLocations,
  userLocation,
  showLocationDropdown,
  locationLoading,
  onToggleLocationDropdown,
  onToggleLocationSelection,
  onClearLocationSelection,
  onGetUserLocation,
  nycAreas,
  selectedVehicles,
  showVehicleDropdown,
  onToggleVehicleDropdown,
  onToggleVehicleSelection,
  onClearVehicleSelection,
  vehicleTypes,
}) => {
  return (
    <div className="flex items-center gap-1 mb-6">
      {/* Airport Filter */}
      <div className="relative dropdown-container">
        <button
          onClick={onToggleAirportDropdown}
          className="flex items-center bg-white rounded-md p-2 shadow-xs border border-gray-200 hover:bg-gray-50"
        >
          <div className="flex items-center gap-1">
            <PiAirplaneTakeoffFill />
            <span className="text-[10px] text-gray-600 mr-1">Airport:</span>
          </div>
          <div className="text-[10px] font-medium text-black truncate flex items-center">
            {selectedAirports.length === 0
              ? "All"
              : selectedAirports.length === 1
              ? airports.find((a) => a.value === selectedAirports[0])?.label
              : `${selectedAirports.length}`}
            {selectedAirports.length > 0 && (
              <div className="ml-1 w-1 h-1 bg-primary rounded-full"></div>
            )}
          </div>
          <svg
            className="w-3 h-3 text-gray-500 ml-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {showAirportDropdown && (
          <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-md shadow-xs border border-gray-200 z-10">
            {selectedAirports.length > 0 && (
              <div className="p-2 border-b border-gray-100">
                <button
                  onClick={onClearAirportSelection}
                  className="text-[10px] text-red-600 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>
            )}
            {airports.map((airport) => {
              const isSelected = airport.value === "" ? selectedAirports.length === 0 : selectedAirports.includes(airport.value);
              return (
                <button
                  key={airport.value}
                  onClick={() => onToggleAirportSelection(airport.value)}
                  className={`w-full text-left p-2 text-[10px] hover:bg-gray-50 flex items-center justify-between ${
                    isSelected ? "bg-blue-50" : ""
                  }`}
                >
                  <span>{airport.label}</span>
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-text-primary"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Location Filter */}
      <div className="relative dropdown-container">
        <button
          onClick={onToggleLocationDropdown}
          className="flex items-center bg-white rounded-md p-2 shadow-xs border border-gray-200 hover:bg-gray-50"
        >
          <div className="flex items-center gap-1">
            <svg
              className="w-3 h-3 text-gray-600"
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
            <span className="text-[10px] text-gray-600 mr-1">
              Location:
            </span>
          </div>
          <div className="text-[10px] font-medium text-black truncate flex items-center">
            {selectedLocations.length === 0
              ? userLocation || ""
              : selectedLocations.length === 1
              ? nycAreas.find((a) => a.value === selectedLocations[0])
                  ?.label
              : `${selectedLocations.length} areas`}
            {(selectedLocations.length > 0 || userLocation) && (
              <div className="ml-1 w-1 h-1 bg-primary rounded-full"></div>
            )}
          </div>
          <svg
            className="w-3 h-3 text-gray-500 ml-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {showLocationDropdown && (
          <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 z-10">
            {/* Get Location Button */}
            <div className="p-2 border-b border-gray-100">
              <button
                onClick={onGetUserLocation}
                disabled={locationLoading}
                className="w-full flex items-center justify-center gap-2 p-1 text-[10px] font-medium text-primary hover:bg-primary hover:text-white rounded-sm border border-primary transition-colors disabled:opacity-50"
              >
                {locationLoading ? "Getting location..." : "Get Location"}
              </button>
            </div>

            {/* Clear Selection */}
            {(selectedLocations.length > 0 || userLocation) && (
              <div className="p-2 border-b border-gray-100">
                <button
                  onClick={onClearLocationSelection}
                  className="text-[10px] text-red-600 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* NYC Areas */}
            <div className="py-1">
              {nycAreas.map((area) => (
                <button
                  key={area.value}
                  onClick={() => onToggleLocationSelection(area.value)}
                  className={`w-full text-left p-2 text-[10px] hover:bg-gray-50 flex items-center justify-between ${
                    selectedLocations.includes(area.value)
                      ? "bg-primary/10"
                      : ""
                  }`}
                >
                  <span>{area.label}</span>
                  {selectedLocations.includes(area.value) && (
                    <svg
                      className="w-3 h-3 text-primary"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Vehicle Filter */}
      <div className="relative dropdown-container">
        <button
          onClick={onToggleVehicleDropdown}
          className="flex items-center bg-white rounded-md p-2 shadow-xs border border-gray-200 hover:bg-gray-50"
        >
          <span className="text-[10px] text-gray-600 mr-1">Vehicle:</span>
          <div className="text-[10px] font-medium text-black truncate flex items-center">
            {selectedVehicles.length === 0
              ? "All"
              : selectedVehicles.length === 1
              ? vehicleTypes.find((v) => v.value === selectedVehicles[0])
                  ?.label
              : `${selectedVehicles.length}`}
            {selectedVehicles.length > 0 && (
              <div className="ml-1 w-1 h-1 bg-primary rounded-full"></div>
            )}
          </div>
          <svg
            className="w-4 h-4 text-gray-500 ml-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {showVehicleDropdown && (
          <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-lg shadow-lg border border-gray-200 z-10">
            {selectedVehicles.length > 0 && (
              <div className="p-2 border-b border-gray-100">
                <button
                  onClick={onClearVehicleSelection}
                  className="text-[10px] text-red-600 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>
            )}
            {vehicleTypes.map((vehicle) => {
              const isSelected = vehicle.value === "" ? selectedVehicles.length === 0 : selectedVehicles.includes(vehicle.value);
              return (
                <button
                  key={vehicle.value}
                  onClick={() => onToggleVehicleSelection(vehicle.value)}
                  className={`w-full text-left px-4 py-2 text-[10px] hover:bg-gray-50 flex items-center justify-between ${
                    isSelected ? "bg-blue-50" : ""
                  }`}
                >
                  <span>{vehicle.label}</span>
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-text-primary"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterOptions;
