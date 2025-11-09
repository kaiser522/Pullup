"use client";
import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { FormikErrors, FormikTouched } from "formik";
import TextInput from "./TextInput";
import Button from "../global/Button";

interface RouteSpecial {
  id: string;
  from: string;
  to: string;
  cost: string;
}

interface RouteSpecialsProps {
  value: RouteSpecial[];
  onChange: (routeSpecials: RouteSpecial[]) => void;
  error?: FormikErrors<RouteSpecial[]>;
  touched?: FormikTouched<RouteSpecial[]>;
}

export default function RouteSpecials({
  value,
  onChange,
  error,
  touched,
}: RouteSpecialsProps) {
  const [routeSpecials, setRouteSpecials] = useState<RouteSpecial[]>(
    value && value.length > 0
      ? value
      : [{ id: Date.now().toString(), from: "", to: "", cost: "" }]
  );

  // Sync with prop value changes
  useEffect(() => {
    if (value && value.length > 0) {
      setRouteSpecials(value);
    }
  }, [value]);

  const addRouteSpecial = () => {
    const newRouteSpecial: RouteSpecial = {
      id: Date.now().toString(),
      from: "",
      to: "",
      cost: "",
    };
    const updated = [...routeSpecials, newRouteSpecial];
    setRouteSpecials(updated);
    onChange(updated);
  };

  const removeRouteSpecial = (id: string) => {
    if (routeSpecials.length > 1) {
      const updated = routeSpecials.filter((route) => route.id !== id);
      setRouteSpecials(updated);
      onChange(updated);
    }
  };

  const updateRouteSpecial = (
    id: string,
    field: keyof Omit<RouteSpecial, "id">,
    value: string
  ) => {
    const updated = routeSpecials.map((route) =>
      route.id === id ? { ...route, [field]: value } : route
    );
    setRouteSpecials(updated);
    onChange(updated);
  };

  return (
    <div>
      <label className="text-sm text-text-label font-medium block mb-2">
        Flat route specials (optional)
      </label>

      <div className="space-y-3">
        {routeSpecials.map((route) => (
          <div key={route.id} className="grid grid-cols-3 gap-2 items-center">
            <div className="flex gap-2 items-center">
              <TextInput
                id={`route-from-${route.id}`}
                label=""
                placeholder="Origin"
                value={route.from}
                onChange={(e) =>
                  updateRouteSpecial(route.id, "from", e.target.value)
                }
                containerClassName="mb-0"
              />
              <div className="col-span-1 flex items-center justify-center">
                <span className="text-gray-400 text-sm">{"->"}</span>
              </div>
            </div>

            <div className="flex gap-2 items-center">
              <TextInput
                id={`route-to-${route.id}`}
                label=""
                placeholder="Destination"
                value={route.to}
                onChange={(e) =>
                  updateRouteSpecial(route.id, "to", e.target.value)
                }
                containerClassName="mb-0"
              />
              <div className="col-span-1 flex items-center justify-center">
                <span className="text-gray-400 text-sm">{"="}</span>
              </div>
            </div>

            <div className="flex gap-2 items-center">
              <TextInput
                id={`route-cost-${route.id}`}
                label=""
                placeholder="$0"
                value={route.cost}
                onChange={(e) =>
                  updateRouteSpecial(route.id, "cost", e.target.value)
                }
                containerClassName="mb-0"
              />
              <div className="col-span-1 flex items-center justify-center">
                {routeSpecials.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRouteSpecial(route.id)}
                    className="w-8 h-8 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <Button
          type="button"
          variant="secondary"
          onClick={addRouteSpecial}
          className="flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Route Special
        </Button>
      </div>

      {error && touched && (
        <div className="text-red-500 text-xs mt-2 font-medium">
          {typeof error === "string"
            ? error
            : "Please check your route specials"}
        </div>
      )}
    </div>
  );
}
