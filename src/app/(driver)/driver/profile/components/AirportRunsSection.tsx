import React from "react";
import Button from "@/components/ui/global/Button";
import { FiEdit } from "react-icons/fi";
import { AIRPORTS, AIRPORT_LABELS_MAP } from "@/constant/constant";

interface AirportRunsSectionProps {
  offersAirportRuns: boolean;
  selectedAirports: string[];
  isEditing: boolean;
  isSaving: boolean;
  onToggleOffers: (value: boolean) => void;
  onToggleAirportSelection: (code: string) => void;
  onEditClick: () => void;
  onSave: () => void;
  onCancel: () => void;
}

const ToggleSwitch: React.FC<{
  value: boolean;
  onChange: (value: boolean) => void;
}> = ({ value, onChange }) => {
  return (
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
  );
};

const AirportRunsSection: React.FC<AirportRunsSectionProps> = ({
  offersAirportRuns,
  selectedAirports,
  isEditing,
  isSaving,
  onToggleOffers,
  onToggleAirportSelection,
  onEditClick,
  onSave,
  onCancel,
}) => {
  const normalizedSelectedAirports = Array.from(
    new Set((selectedAirports || []).map((code) => code.toUpperCase()))
  );

  const selectedAirportLabels = normalizedSelectedAirports
    .map((code) => AIRPORT_LABELS_MAP[code] || code)
    .filter(Boolean);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-text-label">Airport Runs</h3>
        {!isEditing && (
          <button
            type="button"
            onClick={onEditClick}
            className="p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded transition-colors"
            title="Edit airport runs"
          >
            <FiEdit className="w-4 h-4 text-[#E5E5E5]" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-borderColor bg-background2 px-3 py-2.5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-text-primary">
                I do regular airport runs
              </p>
              <p className="text-xs text-text-label2 max-w-sm">
                When this is on, riders can find you using the Airport filters.
              </p>
            </div>
            <ToggleSwitch value={offersAirportRuns} onChange={onToggleOffers} />
          </div>

          {offersAirportRuns && (
            <div className="space-y-2">
              <p className="text-xs text-text-label font-medium">
                Select all airports you regularly serve
              </p>
              <div className="flex flex-wrap gap-2">
                {AIRPORTS.map((airport) => {
                  const code = airport.code.toUpperCase();
                  const isSelected = normalizedSelectedAirports.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onToggleAirportSelection(code)}
                      className={`rounded-full border-2 px-3 py-1 text-xs font-medium transition-colors ${
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-borderColor bg-background2 text-text-label hover:border-primary"
                      }`}
                    >
                      {airport.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-text-label2">
                Select all airports you regularly serve. Riders can filter for you by these airports on the main Driver feed.
              </p>
            </div>
          )}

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
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-borderColor py-3.5">
            <label className="text-xs text-text-label font-medium">
              Status:
            </label>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                offersAirportRuns
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {offersAirportRuns ? "On" : "Off"}
            </span>
          </div>
          <div className="flex items-center gap-2 py-3.5">
            <label className="text-xs text-text-label font-medium">
              Airports:
            </label>
            <div className="flex-1">
              {offersAirportRuns && selectedAirportLabels.length > 0 ? (
                <span className="text-sm text-text-primary">
                  {selectedAirportLabels.join(" • ")}
                </span>
              ) : (
                <span className="text-sm text-text-primary">—</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AirportRunsSection;
