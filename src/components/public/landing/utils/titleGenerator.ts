// Utility function for generating dynamic titles based on filter selections

interface TitleGeneratorProps {
  selectedAirports: string[];
  selectedLocations: string[];
  selectedVehicles: string[];
  userLocation: string;
  airports: Array<{ value: string; label: string }>;
  nycAreas: Array<{ value: string; label: string }>;
  vehicleTypes: Array<{ value: string; label: string }>;
}

export const generateDynamicTitle = ({
  selectedAirports,
  selectedLocations,
  selectedVehicles,
  userLocation,
  airports,
  nycAreas,
  vehicleTypes,
}: TitleGeneratorProps): string => {
  // Base title
  let title = "See Drivers running";
  
  // Add airport information
  if (selectedAirports.length === 0) {
    return "See Who's Pulling Up Near You";
  } else if (selectedAirports.length === 1) {
    const selectedAirport = airports.find((a) => a.value === selectedAirports[0]);
    title += ` ${selectedAirport?.label || 'airport'} routes`;
  } else {
    // Show exact airport names for multiple selections
    const selectedAirportNames = selectedAirports
      .map(airportValue => airports.find(a => a.value === airportValue)?.label)
      .filter(Boolean)
      .join(', ');
    title += ` ${selectedAirportNames} routes`;
  }
  
  // Add location context if selected
  if (selectedLocations.length > 0) {
    if (selectedLocations.length === 1) {
      const selectedLocation = nycAreas.find((a) => a.value === selectedLocations[0]);
      title += ` from ${selectedLocation?.label || 'selected area'}`;
    } else {
      // Show exact location names for multiple selections
      const selectedLocationNames = selectedLocations
        .map(locationValue => nycAreas.find(a => a.value === locationValue)?.label)
        .filter(Boolean)
        .join(', ');
      title += ` from ${selectedLocationNames}`;
    }
  } else if (userLocation) {
    title += ` near ${userLocation}`;
  }
  
  // Add vehicle context if selected
  if (selectedVehicles.length > 0) {
    if (selectedVehicles.length === 1) {
      const selectedVehicle = vehicleTypes.find((v) => v.value === selectedVehicles[0]);
      title += ` (${selectedVehicle?.label || 'vehicle'} only)`;
    } else {
      // Show exact vehicle names for multiple selections
      const selectedVehicleNames = selectedVehicles
        .map(vehicleValue => vehicleTypes.find(v => v.value === vehicleValue)?.label)
        .filter(Boolean)
        .join(', ');
      title += ` (${selectedVehicleNames})`;
    }
  }
  
  return title;
};
