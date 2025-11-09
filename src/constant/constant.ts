export const VEHICLE_TYPES = [
  "Sedan",
  "SUV",
  "Van",
  "Truck",
];

export const AIRPORTS = [
  { code: "JFK", label: "JFK" },
  { code: "LGA", label: "LaGuardia" },
  { code: "EWR", label: "Newark" },
];

export const AIRPORT_CODES = AIRPORTS.map((airport) => airport.code);

export const AIRPORT_LABELS_MAP = AIRPORTS.reduce<Record<string, string>>(
  (acc, airport) => {
    acc[airport.code] = airport.label;
    return acc;
  },
  {}
);

// Flat Rate Promos - Predefined routes
export interface FlatRatePromo {
  id: string;
  name: string;
  type: 'airport' | 'hotel' | 'landmark';
  icon: string; // icon name or SVG path
}

export const AIRPORT_ROUTES: FlatRatePromo[] = [
  { id: 'jfk-times-square', name: 'JFK ↔ Times Square', type: 'airport', icon: 'airport' },
  { id: 'jfk-sheraton', name: 'JFK ↔ Sheraton Times Square', type: 'airport', icon: 'airport' },
  { id: 'jfk-hilton', name: 'JFK ↔ Hilton Midtown', type: 'airport', icon: 'airport' },
  { id: 'jfk-grand-central', name: 'JFK ↔ Grand Central Terminal', type: 'airport', icon: 'airport' },
];

export const MAJOR_HOTELS: FlatRatePromo[] = [
  { id: 'marriott-marquis', name: 'Marriott Marquis (Times Square)', type: 'hotel', icon: 'hotel' },
  { id: 'hilton-midtown', name: 'Hilton Midtown', type: 'hotel', icon: 'hotel' },
  { id: 'sheraton-times-square', name: 'Sheraton Times Square', type: 'hotel', icon: 'hotel' },
  { id: 'plaza-hotel', name: 'The Plaza Hotel', type: 'hotel', icon: 'hotel' },
];

export const LANDMARKS_ATTRACTIONS: FlatRatePromo[] = [
  { id: 'times-square', name: 'Times Square', type: 'landmark', icon: 'landmark' },
  { id: 'central-park', name: 'Central Park (South Entrance)', type: 'landmark', icon: 'landmark' },
  { id: 'empire-state', name: 'Empire State Building', type: 'landmark', icon: 'landmark' },
  { id: 'statue-liberty', name: 'Statue of Liberty Ferry (Battery Park)', type: 'landmark', icon: 'landmark' },
];
