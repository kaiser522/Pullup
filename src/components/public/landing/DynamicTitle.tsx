"use client";

import React from "react";
import { generateDynamicTitle } from "./utils/titleGenerator";

interface DynamicTitleProps {
  selectedAirports: string[];
  selectedLocations: string[];
  selectedVehicles: string[];
  userLocation: string;
  airports: Array<{ value: string; label: string }>;
  nycAreas: Array<{ value: string; label: string }>;
  vehicleTypes: Array<{ value: string; label: string }>;
}

const DynamicTitle: React.FC<DynamicTitleProps> = (props) => {
  return (
    <div className="mb-4">
      <h1 className="text-lg font-bold text-black leading-tight">
        {generateDynamicTitle(props)}
      </h1>
    </div>
  );
};

export default DynamicTitle;
