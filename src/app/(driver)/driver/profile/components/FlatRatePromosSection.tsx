"use client";

import React from "react";
import RouteSpecials from "@/components/ui/form/RouteSpecials";
import DistanceRates from "@/components/ui/form/DistanceRates";
import Button from "@/components/ui/global/Button";
import { FiEdit } from "react-icons/fi";

export interface RouteSpecial {
  id: string;
  from: string;
  to: string;
  cost: string;
}

export interface DistanceRate {
  id: string;
  name: string;
  distanceRange: string;
  price: string;
}

interface BaseSectionProps {
  isEditing: boolean;
  isSaving?: boolean;
  onEditClick?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
}

interface FlatRouteSpecialsSectionProps extends BaseSectionProps {
  flatRouteSpecials: RouteSpecial[];
  onRouteSpecialsChange: (routes: RouteSpecial[]) => void;
}

interface DistanceRatesSectionProps extends BaseSectionProps {
  distanceRates: DistanceRate[];
  onDistanceRatesChange: (rates: DistanceRate[]) => void;
}

const ActionButtons: React.FC<{
  isSaving?: boolean;
  onCancel?: () => void;
  onSave?: () => void;
}> = ({ isSaving, onCancel, onSave }) => {
  if (!onSave || !onCancel) {
    return null;
  }

  return (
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
        className="!px-4 !py-2 !w-24"
      >
        {isSaving ? "Saving..." : "Save"}
      </Button>
    </div>
  );
};

const EditButton: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  if (!onClick) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 text-[#E5E5E5]"
    >
      <FiEdit className="w-4 h-4" />
    </button>
  );
};

const formatFlatRouteCost = (cost?: string | number) => {
  if (cost === undefined || cost === null) {
    return "";
  }

  const normalized =
    typeof cost === "number" ? cost.toString() : cost.toString().trim();

  if (!normalized) {
    return "";
  }

  return normalized.startsWith("$") ? normalized : `$${normalized}`;
};

export const FlatRouteSpecialsSection: React.FC<FlatRouteSpecialsSectionProps> = ({
  flatRouteSpecials,
  isEditing,
  isSaving = false,
  onRouteSpecialsChange,
  onEditClick,
  onSave,
  onCancel,
}) => {
  if (!isEditing) {
    return (
      <section className="mb-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Flat Route Specials</h2>
            <p className="text-[10px] text-text-primary">
              {`Get seen by more riders! Promote your favorite routes with a flat fare that appears instantly in the rider feed.`}
            </p>
          </div>
          <EditButton onClick={onEditClick} />
        </div>

        {flatRouteSpecials && flatRouteSpecials.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {flatRouteSpecials.map((route) => {
              const formattedCost = formatFlatRouteCost(route.cost);
              const hasRoute = Boolean(route.from || route.to);

              return (
                <div
                  key={route.id || `${route.from}-${route.to}-${route.cost}`}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white/60 px-4 py-3 shadow-sm backdrop-blur"
                >
                  {hasRoute && (
                    <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                      {route.from && (
                        <span className="capitalize">{route.from}</span>
                      )}
                      {route.from && route.to && (
                        <span className="text-text-label">→</span>
                      )}
                      {route.to && (
                        <span className="capitalize">{route.to}</span>
                      )}
                    </div>
                  )}
                  {formattedCost && (
                    <span className="text-lg font-semibold text-text-primary">
                      {formattedCost}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-text-label2">No route specials added</p>
        )}
      </section>
    );
  }

  return (
    <section className="mb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Flat Route Specials</h2>
      </div>
      <p className="text-[10px] text-text-primary">
        {`Highlight your go-to lanes and set an eye-catching flat fare riders will see instantly.`}
      </p>
      <div className="rounded-xl border border-gray-200 bg-white/60 p-4 shadow-sm backdrop-blur">
        <RouteSpecials
          value={flatRouteSpecials}
          onChange={onRouteSpecialsChange}
        />
      </div>
      <ActionButtons isSaving={isSaving} onCancel={onCancel} onSave={onSave} />
    </section>
  );
};

export const DistanceRatesSection: React.FC<DistanceRatesSectionProps> = ({
  distanceRates,
  isEditing,
  isSaving = false,
  onDistanceRatesChange,
  onEditClick,
  onSave,
  onCancel,
}) => {
  if (!isEditing) {
    return (
      <section className="mb-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Flat Rates by Distance</h2>
            <p className="text-[10px] text-text-primary">
              {`Create simple distance-based fares so riders always know what to expect within your coverage zone.`}
            </p>
          </div>
          <EditButton onClick={onEditClick} />
        </div>

        {distanceRates && distanceRates.length > 0 ? (
          <div className="space-y-2">
            {distanceRates.map((rate) => (
              <div
                key={rate.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3"
              >
                <div>
                  <div className="text-sm font-medium text-text-primary">
                    {rate.name}
                  </div>
                  <div className="text-xs text-text-label2">
                    {rate.distanceRange}
                  </div>
                </div>
                <span className="text-sm font-medium text-text-primary">
                  ${rate.price}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-label2">No distance rates set</p>
        )}
      </section>
    );
  }

  return (
    <section className="mb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Flat Rates by Distance</h2>
      </div>
      <p className="text-[10px] text-text-primary">
        {`Build quick-reference fares by distance so riders can instantly match a trip to your price.`}
      </p>
      <div className="rounded-xl border border-gray-200 bg-white/60 p-4 shadow-sm backdrop-blur">
        <DistanceRates
          value={distanceRates}
          onChange={onDistanceRatesChange}
        />
      </div>
      <ActionButtons isSaving={isSaving} onCancel={onCancel} onSave={onSave} />
    </section>
  );
};

export type { FlatRouteSpecialsSectionProps, DistanceRatesSectionProps };
