import Image from "next/image";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Driver } from "@/types/public";
import Button from "@/components/ui/global/Button";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { AIRPORT_LABELS_MAP } from "@/constant/constant";

interface DriverCardProps {
  driver: Driver;
  onAuthRequired?: () => void;
  onToggleFavorite?: (driverId: string) => void;
  isFavorited?: boolean;
  isToggleLoading?: boolean;
  canFavorite?: boolean;
}

const DriverCard = ({
  driver,
  onAuthRequired,
  onToggleFavorite,
  isFavorited = false,
  isToggleLoading = false,
  canFavorite = false,
}: DriverCardProps) => {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatName = (firstName: string, lastName: string) => {
    const formattedFirstName =
      firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    const formattedLastName =
      lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase();
    return `${formattedFirstName} ${formattedLastName.charAt(0)}.`;
  };

  const [showVerifiedTooltip, setShowVerifiedTooltip] = useState(false);
  const driverLocation = driver.location?.trim();

  const airportLabels =
    driver.offers_airport_runs && Array.isArray(driver.airport_list)
      ? Array.from(
          new Set(
            driver.airport_list
              .map((code) => (code ?? "").toString().toUpperCase())
              .filter((code) => code.length > 0)
          )
        ).map((code) => AIRPORT_LABELS_MAP[code] || code)
      : [];

  useEffect(() => {
    if (!showVerifiedTooltip) return;
    const timeoutId = window.setTimeout(() => {
      setShowVerifiedTooltip(false);
    }, 1600);
    return () => window.clearTimeout(timeoutId);
  }, [showVerifiedTooltip]);

  return (
    <Link
      href={`/driver/${driver.id}`}
      className={`flex-shrink-0 card-premium !pt-[11.11px] !pb-[11.91px] !px-[11.67px] !shadow-none relative transition-all duration-300 !rounded-md flex flex-col justify-between hover:opacity-90`}
    >
      <div>
        {/* Profile Header */}
        <div className="flex items-center gap-2 mb-3.5">
          <div className="relative">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center font-semibold text-purple-700">
              {driver.profile_picture_url ? (
                <div className="relative w-11 h-11 rounded-full">
                  <Image
                    src={driver.profile_picture_url}
                    alt={formatName(driver.first_name, driver.last_name)}
                    width={0}
                    height={0}
                    sizes="100vw"
                    className="object-cover w-full h-full rounded-full"
                  />
                  <button
                    type="button"
                    aria-label="Pull-up verified"
                    onClick={() => setShowVerifiedTooltip(true)}
                    className="absolute -top-1 -right-1"
                  >
                    <Image
                      src={"/icons/verified.svg"}
                      alt="verified"
                      width={18}
                      height={18}
                      sizes="100vw"
                    />
                    {showVerifiedTooltip && (
                      <span className="absolute top-5 z-10 bg-black text-white text-[9px] px-2 py-1 rounded shadow-lg whitespace-nowrap">
                        Pull-Up verified
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                getInitials(driver.first_name, driver.last_name)
              )}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <h3 className="font-bold text-black text-sm">
                  {formatName(driver.first_name, driver.last_name)}
                </h3>
                <Image
                  src={"/boost.png"}
                  alt="boost"
                  width={16}
                  height={16}
                  sizes="100vw"
                  className="w-6 h-4"
                />
              </div>
              {canFavorite && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (isToggleLoading) {
                      return;
                    }
                    if (onToggleFavorite) {
                      onToggleFavorite(driver.id);
                    } else if (onAuthRequired) {
                      onAuthRequired();
                    }
                  }}
                  className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors ${isToggleLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                  aria-label={isFavorited ? "Remove from favorites" : "Save to favorites"}
                  aria-pressed={isFavorited}
                  disabled={isToggleLoading}
                >
                  {isFavorited ? (
                    <AiFillHeart className="text-primary w-4 h-4" />
                  ) : (
                    <AiOutlineHeart className="text-primary w-4 h-4" />
                  )}
                </button>
              )}
            </div>
            {driverLocation && (
              <p className="text-[10px] text-black">
                Safe from {driverLocation}
              </p>
            )}
          </div>
        </div>
        {airportLabels.length > 0 && (
          <div className="mb-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
              Airport runs:
              <span className="text-text-primary">
                {airportLabels.join(" • ")}
              </span>
            </span>
          </div>
        )}
        {/* Vehicle Image */}
        <div className="mb-[11.8px] relative">
          <Image
            src={
              driver.vehicle_photo_urls && driver.vehicle_photo_urls.length > 0
                ? driver.vehicle_photo_urls[0]
                : "/images/vehicle.png"
            }
            alt={driver.vehicle_type || "Vehicle"}
            width={0}
            height={0}
            sizes="100vw"
            className="object-cover w-full h-24 md:h-[300px] rounded-lg"
          />
        </div>

        {/* Run Rates Section */}
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs text-black !font-medium">Flats Rates:</h4>
            <span className="text-[#25C425] text-[9px]">• Near Me</span>
          </div>
          {/* Flat Rates by Distance */}
          <ul className="mt-1 text-[10px] text-[#030504]">
            {driver.distance_rates && driver.distance_rates.length > 0 ? (
              driver.distance_rates.map((rate) => (
                <li key={rate.id}>
                  <span className="text-sm">•</span> {rate.name} (
                  {rate.distanceRange}):{" "}
                  <span className="font-semibold">${rate.price}</span>
                </li>
              ))
            ) : (
              // Fallback to default rates if no data
              <>
                <li>
                  <span className="text-sm">•</span> Mini (0–2 mi):{" "}
                  <span className="font-semibold">$10</span>
                </li>
                <li>
                  <span className="text-sm">•</span> Short (3–6 mi):{" "}
                  <span className="font-semibold">$20</span>
                </li>
                <li>
                  <span className="text-sm">•</span> Medium (7–12 mi):{" "}
                  <span className="font-semibold">$35</span>
                </li>
                <li>
                  <span className="text-sm">•</span> City (13–20 mi):{" "}
                  <span className="font-semibold">$50</span>
                </li>
                <li>
                  <span className="text-sm">•</span> Extended (21–36 mi):{" "}
                  <span className="font-semibold">$75</span>
                </li>
              </>
            )}
          </ul>
        </div>
        <div className="mb-3 space-y-3">
          <h4 className="text-xs text-black !font-medium">
            Long-Term Options:
          </h4>
          <div>
            <div className="text-[10.72px] text-[#030504]">
              <span className="font-semibold">
                <span className="text-sm">•</span> ${driver.hourly_rate || 20}
              </span>{" "}
              per hour • {driver.min_hours || 2}hours min
            </div>
            <div className="text-[10.72px] text-[#030504]">
              <span className="font-semibold">
                <span className="text-sm">•</span> ${driver.daily_rate || 250}
              </span>{" "}
              daily •{" "}
              {driver.flexible_hours_from && driver.flexible_hours_to
                ? `${(() => {
                    const startTime = driver.flexible_hours_from;
                    const endTime = driver.flexible_hours_to;

                    // Convert time strings to minutes for calculation
                    const startMinutes =
                      parseInt(startTime.split(":")[0]) * 60 +
                      parseInt(startTime.split(":")[1]);
                    const endMinutes =
                      parseInt(endTime.split(":")[0]) * 60 +
                      parseInt(endTime.split(":")[1]);

                    // Calculate difference in minutes
                    let diffMinutes = endMinutes - startMinutes;

                    // Handle case where end time is next day (e.g., 22:00 to 06:00)
                    if (diffMinutes < 0) {
                      diffMinutes += 24 * 60; // Add 24 hours
                    }

                    // Convert back to hours and minutes
                    const hours = Math.floor(diffMinutes / 60);
                    const minutes = diffMinutes % 60;

                    if (minutes === 0) {
                      return `${hours}h`;
                    } else {
                      return `${hours}h ${minutes}m`;
                    }
                  })()}`
                : `N/A`}
            </div>
          </div>
        </div>
        <div className="text-xs">
          <span className="font-medium text-primary">
            <span className="text-sm">•</span>
            Vehicle Type:{" "}
            <span className="capitalize font-normal text-black text-[10.72px]">
              {driver.vehicle_type || "Sedan"}
            </span>
          </span>
        </div>
        <div className="text-xs mb-3">
          <span className="font-medium text-primary">
            <span className="text-sm">•</span>
            Payment:{" "}
            <span className="capitalize font-normal text-black text-[10.72px]">
              {driver.payment_methods || "N/A"}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1 border-b pb-3 mb-3 text-xs">
          <span className="flex items-center">
            <span className="text-sm text-primary">•</span>
            <span className="text-primary">Wheelchair:</span>
            <span
              className={`rounded-full text-[10px] px-2 py-[1px] font-semibold  ${
                driver.wheelchair_available
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {driver.wheelchair_available ? "Available" : "N/A"}
            </span>
          </span>
          <span className="flex items-center">
            <span className="text-sm text-primary">•</span>
            <span className="text-primary">Luggage:</span>
            <span
              className={`rounded-full px-2 text-[10px] py-[1px] font-semibold  ${
                driver.luggage_available
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {driver.luggage_available ? "Available" : "N/A"}
            </span>
          </span>
        </div>
        <div className="text-xs">
          <span className="text-xs">•</span>
          Special Deals:{" "}
          {driver.promotional_text || "No special deals available"}
        </div>
      </div>
      <Button
        variant="primary"
        className="!w-full !px-6 !py-2 text-xs font-semibold"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onAuthRequired) {
            onAuthRequired();
          }
        }}
      >
        Contact Driver
      </Button>
    </Link>
  );
};

export default DriverCard;
