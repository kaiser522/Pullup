"use client";
import React from "react";
import { FormikErrors } from "formik";
import { RiPinDistanceFill } from "react-icons/ri";

interface DistanceRate {
  id: string;
  name: string;
  distanceRange: string;
  price: string;
}

interface DistanceRatesProps {
  value: DistanceRate[];
  onChange: (rates: DistanceRate[]) => void;
  error?: FormikErrors<DistanceRate[]>;
  touched?: boolean;
}

const DistanceRates: React.FC<DistanceRatesProps> = ({
  value,
  onChange,
  error,
  touched,
}) => {
  const defaultRates: DistanceRate[] = [
    {
      id: "mini-trip",
      name: "Mini Trip",
      distanceRange: "0-2 miles",
      price: "10",
    },
    {
      id: "short-trip",
      name: "Short Trip (Nearby)",
      distanceRange: "3-6 miles",
      price: "20",
    },
    {
      id: "medium-trip",
      name: "Medium Trip",
      distanceRange: "7-12 miles",
      price: "35",
    },
    {
      id: "city-trip",
      name: "City Trip",
      distanceRange: "13-20 miles",
      price: "50",
    },
    {
      id: "extended-trip",
      name: "Extended Trip",
      distanceRange: "21-35 miles",
      price: "75",
    },
  ];

  // Initialize with default rates if value is empty
  React.useEffect(() => {
    if (!value || value.length === 0) {
      onChange(defaultRates);
    }
  }, [value, onChange]);

  const handlePriceChange = (id: string, newPrice: string) => {
    const updatedRates = value.map((rate) =>
      rate.id === id ? { ...rate, price: newPrice } : rate
    );
    onChange(updatedRates);
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-medium text-text-label mb-1">
          Flat Rates by Distance
        </h3>
        <p className="text-xs text-text-label2">
          Set simple, distance-based rates riders can see instantly—no surge, no
          surprises.
        </p>
        <p className="text-xs text-text-label2">
          (Rates appear live on the rider feed for zones within your radius)
        </p>
      </div>

      <div className="space-y-2">
        {value.map((rate) => (
          <div
            key={rate.id}
            className="bg-background2 rounded-lg p-3 border border-borderColor hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <RiPinDistanceFill className="text-primary w-8 h-8" />
                <div className="flex-1">
                  <div className="font-medium text-sm text-text-label">
                    {rate.name}
                  </div>
                  <div className="text-xs text-text-label2">
                    {rate.distanceRange}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <div className="font-semibold text-text-primary">
                    ${rate.price}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2">
              <input
                type="number"
                value={rate.price}
                onChange={(e) => handlePriceChange(rate.id, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-borderColor rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter price"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        ))}
      </div>

      {error && touched && (
        <div className="text-red-500 text-xs font-medium">
          {Array.isArray(error) ? error.join(", ") : error}
        </div>
      )}
    </div>
  );
};

export default DistanceRates;
