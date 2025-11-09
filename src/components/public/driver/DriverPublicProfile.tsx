"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Button from "@/components/ui/global/Button";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BsStarFill } from "react-icons/bs";
import WaitListCard from "../landing/WaitListCard";
import { FaMapMarkerAlt } from "react-icons/fa";
import { BiSolidPhoneCall } from "react-icons/bi";
import TrustapEscrowSection from "./TrustapEscrowSection";
import { parsePaymentMethods } from "@/utils/paymentMethods";
import { useUserStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import AuthModal from "@/components/auth/AuthModal";
import { AIRPORT_LABELS_MAP } from "@/constant/constant";

export interface PublicDriverProfileData {
  id: string;
  first_name: string;
  last_name: string;
  profile_picture_url?: string | null;
  verified: boolean;
  location?: string | null;
  active: boolean;
  vehicle_type?: string | null;
  vehicle_photo_urls?: string[] | null;
  hourly_rate?: number | null;
  daily_rate?: number | null;
  flat_route_specials?: Array<{
    id?: string;
    from: string;
    to: string;
    cost: string;
  }> | null;
  distance_rates?: Array<{
    id: string;
    name: string;
    distanceRange: string;
    price: string;
  }> | null;
  promotional_text?: string | null;
  payment_methods?: string | string[] | null;
  phone?: string | null;
  trustap_link?: string | null;
  show_trustap_badge?: boolean | null;
  wheelchair_available?: boolean | null;
  luggage_available?: boolean | null;
  offers_airport_runs?: boolean | null;
  airport_list?: string[] | null;
}

interface DriverPublicProfileProps {
  driver: PublicDriverProfileData;
  disableViewLogging?: boolean;
}

const DriverPublicProfile: React.FC<DriverPublicProfileProps> = ({
  driver,
  disableViewLogging = false,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { isAuthenticated, session, role } = useUserStore();
  const currentUserId = session?.user?.id ?? null;
  const canFavoriteDriverProfile = !isAuthenticated || role === "rider";

  useEffect(() => {
    if (isAuthenticated) {
      setIsAuthModalOpen(false);
    }
  }, [isAuthenticated]);

  // Log view when component mounts
  useEffect(() => {
    if (disableViewLogging) {
      return;
    }

    const logView = async () => {
      try {
        await fetch("/api/drivers/profile/views", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ driverId: driver.id }),
        });
      } catch (error) {
        // Silently fail - view logging shouldn't break the page
        console.error("Failed to log view:", error);
      }
    };

    logView();
  }, [driver.id, disableViewLogging]);

  useEffect(() => {
    if (!isAuthenticated || !currentUserId) {
      setIsSaved(false);
      return;
    }

    let isMounted = true;

    const loadFavoriteStatus = async () => {
      try {
        const { data, error } = await supabase
          .from("favorites")
          .select("id")
          .eq("favorite_type", "driver")
          .eq("driver_id", driver.id)
          .eq("user_id", currentUserId)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (isMounted) {
          setIsSaved(Boolean(data));
        }
      } catch (error) {
        console.error("Failed to load favorite status:", error);
      }
    };

    loadFavoriteStatus();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, currentUserId, driver.id]);

  const vehicleImages =
    driver.vehicle_photo_urls && driver.vehicle_photo_urls.length > 0
      ? driver.vehicle_photo_urls
      : ["/images/vehicle.png"];

  const nextImage = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentImageIndex((prev) => (prev + 1) % vehicleImages.length);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const prevImage = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentImageIndex(
      (prev) => (prev - 1 + vehicleImages.length) % vehicleImages.length
    );
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const goToImage = (index: number) => {
    if (isTransitioning || index === currentImageIndex) return;
    setIsTransitioning(true);
    setCurrentImageIndex(index);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const formatName = (firstName: string, lastName: string) => {
    const formattedFirstName =
      firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    const formattedLastName =
      lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase();
    return `${formattedFirstName} ${formattedLastName}`;
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const handleSaveDriver = async () => {
    if (!isAuthenticated || !currentUserId) {
      setIsAuthModalOpen(true);
      return;
    }

    if (role !== "rider") {
      if (role === "driver" && currentUserId === driver.id) {
        toast.info("You can't favorite your own profile.");
      } else {
        toast.info("Switch to a rider account to save drivers.");
      }
      return;
    }

    if (isSaveLoading) {
      return;
    }

    setIsSaveLoading(true);

    try {
      if (isSaved) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", currentUserId)
          .eq("favorite_type", "driver")
          .eq("driver_id", driver.id);

        if (error) {
          throw error;
        }

        setIsSaved(false);
        toast.success("Driver removed from favorites");
      } else {
        const { error } = await supabase.from("favorites").insert({
          user_id: currentUserId,
          favorite_type: "driver",
          driver_id: driver.id,
        });

        if (error) {
          throw error;
        }

        setIsSaved(true);
        toast.success("Driver added to favorites");
      }
    } catch (error) {
      console.error("Failed to update favorite:", error);
      toast.error("Unable to update favorites. Please try again.");
    } finally {
      setIsSaveLoading(false);
    }
  };

  const handleCall = () => {
    if (driver.phone) {
      window.location.href = `tel:${driver.phone}`;
    }
  };

  const parsedPaymentMethods = parsePaymentMethods(driver.payment_methods);
  const paymentMethods = (parsedPaymentMethods.length
    ? parsedPaymentMethods
    : []
  ).map((method) => method.toLowerCase());

  const airportCodesRaw =
    driver.offers_airport_runs && Array.isArray(driver.airport_list)
      ? driver.airport_list
          .map((code) => (code ?? "").toString().toUpperCase())
          .filter((code) => code.length > 0)
      : [];

  const airportLabels =
    airportCodesRaw.length > 0
      ? Array.from(new Set(airportCodesRaw)).map(
          (code) => AIRPORT_LABELS_MAP[code] || code
        )
      : [];


  const formatFlatRouteCost = (cost?: string | number | null) => {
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

  const flatRouteSpecials =
    driver.flat_route_specials?.filter((special) =>
      [special.from, special.to, special.cost].some((value) =>
        typeof value === "string"
          ? value.trim().length > 0
          : value !== undefined && value !== null
      )
    ) ?? [];

  return (
    <>
      <div className="min-h-screen bg-background container-premium pt-3">
      <WaitListCard />
      <div className="pt-8">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-4">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
              {/* Profile Info */}
              <div className="flex items-center justify-between gap-4">
                <div className="relative flex items-center gap-2">
                  {driver.profile_picture_url ? (
                    <div className="relative min-w-[50px] max-w-[50px] h-[50px] rounded-full overflow-hidden">
                      <Image
                        src={driver.profile_picture_url}
                        alt={formatName(driver.first_name, driver.last_name)}
                        width={0}
                        height={0}
                        sizes="100vw"
                        className="object-cover w-full h-full"
                      />
                      {driver.verified && (
                        <div className="absolute -top-1 -right-1">
                          <Image
                            src="/icons/verified.svg"
                            alt="verified"
                            width={20}
                            height={20}
                            className="w-5 h-5"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center font-semibold text-purple-700 text-xl md:text-2xl">
                      {getInitials(driver.first_name, driver.last_name)}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm md:text-base font-bold text-text-primary">
                      {formatName(driver.first_name, driver.last_name)}
                    </span>
                    <span className="text-xs md:text-sm text-text-primary">
                      Safe Rides {driver.location || "Brooklyn"}
                    </span>
                  </div>
                </div>
                {driver.location && (
                  <div className="flex items-center gap-1 text-text-primary text-xs">
                    <FaMapMarkerAlt className="w-3 h-3" />
                    <span>{driver.location}</span>
                  </div>
                )}
              </div>
            </div>
            {driver.offers_airport_runs && airportLabels.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  Airport runs:
                  <span className="text-text-primary">
                    {airportLabels.join(" • ")}
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* Vehicle Image Section */}
          <div className="relative mb-7 rounded-[20px] overflow-hidden">
            <div className="relative w-full h-[174px] md:h-[500px] bg-gray-800 overflow-hidden">
              {/* Image Container with Slide Animation */}
              <div
                className="relative w-full h-full flex transition-transform duration-300 ease-in-out"
                style={{
                  transform: `translateX(-${currentImageIndex * 100}%)`,
                }}
              >
                {vehicleImages.map((imageUrl, index) => (
                  <div
                    key={index}
                    className="relative min-w-full h-full flex-shrink-0"
                  >
                    <Image
                      src={imageUrl}
                      alt={`${driver.vehicle_type || "Vehicle"} - Image ${
                        index + 1
                      }`}
                      fill
                      className="object-cover"
                      priority={index === 0}
                    />
                  </div>
                ))}
              </div>

              {/* Navigation Arrows */}
              {vehicleImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    disabled={isTransitioning}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 active:bg-black/90 flex items-center justify-center text-white transition-all z-10 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Previous image"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={nextImage}
                    disabled={isTransitioning}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 active:bg-black/90 flex items-center justify-center text-white transition-all z-10 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Next image"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </>
              )}

              {/* Image Indicators */}
              {vehicleImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  {vehicleImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => goToImage(index)}
                      disabled={isTransitioning}
                      className={`rounded-full transition-all duration-300 ${
                        index === currentImageIndex
                          ? "bg-white w-6 h-2"
                          : "bg-white/50 w-2 h-2 hover:bg-white/70"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      aria-label={`Go to image ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Run Rates Section */}
          <div className="mb-5">
            <h2 className="text-lg font-bold text-text-primary mb-4">
              Run Rates:
            </h2>
            <div className="card-premium space-y-4">
              <div className="flex flex-wrap gap-6">
                <div className="min-w-[120px]">
                  <p className="text-xs text-text-label mb-1">Hourly</p>
                  <p className="text-lg font-medium text-text-primary">
                    ${driver.hourly_rate || 20}/hr
                  </p>
                </div>
                <div className="min-w-[120px]">
                  <p className="text-xs text-text-label mb-1">Daily</p>
                  <p className="text-lg font-medium text-text-primary">
                    ${driver.daily_rate || 100}/day
                  </p>
                </div>
              </div>

              {flatRouteSpecials.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-text-label">
                      Flat Route Specials
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {flatRouteSpecials.map((special) => (
                      <div
                        key={special.id || `${special.from}-${special.to}-${special.cost}`}
                        className="rounded-xl border border-gray-200 bg-white/60 px-4 py-3 shadow-sm backdrop-blur flex items-center justify-between"
                      >
                        {(special.from || special.to) && (
                          <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                            {special.from && (
                              <span className="capitalize">{special.from}</span>
                            )}
                            {special.from && special.to && (
                              <span className="text-text-label">→</span>
                            )}
                            {special.to && (
                              <span className="capitalize">{special.to}</span>
                            )}
                          </div>
                        )}
                        {formatFlatRouteCost(special.cost) && (
                          <p className="text-lg font-semibold text-text-primary">
                            {formatFlatRouteCost(special.cost)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Details & Payment Methods */}
          <div className="mb-6">
            <div className="space-y-5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-text-primary">
                  <span className="text-md font-bold md:text-base">
                    Vehicle type:
                  </span>
                  <span className="text-md font-bold md:text-base capitalize">
                    {driver.vehicle_type || "Sedan"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-text-primary">
                  <span className="text-md font-bold md:text-base">
                    Wheelchair Accessible:
                  </span>
                  <span className="text-md md:text-base font-bold">
                    {driver.wheelchair_available ? "Yes" : "No"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-text-primary">
                  <span className="text-md font-bold md:text-base">
                    Luggage Friendly:
                  </span>
                  <span className="text-md md:text-base font-bold">
                    {driver.luggage_available ? "Yes" : "No"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-text-primary">
                <span className="text-xs md:text-base text-text-label">
                  Payment Methods:
                </span>
                <span className="text-md font-semibold">
                  {paymentMethods.length > 0 ? paymentMethods.map((method, index) => (
                    <span key={index}>
                      {method}
                      {index < paymentMethods.length - 1 && (
                        <span className="mx-1 text-text-label">•</span>
                      )}
                    </span>
                  )) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
          <TrustapEscrowSection
            trustapLink={driver.trustap_link}
            showBadge={driver.show_trustap_badge || false}
            isDriverView={false}
          />

          {/* Payment Disclaimer */}
          <div className="mb-6">
            <p className="text-xs text-gray-500">
              Pull-Up is not a payment processor and does not handle any money
              between riders and drivers. Any payments are handled directly
              between users using third-party services such as Trustap, Cash
              App, Zelle, or others, under those services&apos; own terms and
              policies.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex  gap-2 mb-6">
            <Button
              variant="secondary"
              onClick={handleCall}
              className="flex-1 flex items-center justify-center gap-[6px] !bg-white !text-black  !py-[10px]"
            >
              <BiSolidPhoneCall className="w-4 h-4" />
              <span>Call</span>
            </Button>
            {canFavoriteDriverProfile && (
              <Button
                variant="primary"
                onClick={handleSaveDriver}
                className="flex-1 flex items-center justify-center gap-[6px] !bg-black !py-[10px]"
                disabled={isSaveLoading}
                aria-pressed={isSaved}
              >
                {isSaved ? (
                  <AiFillHeart className="w-4 h-4" />
                ) : (
                  <AiOutlineHeart className="w-4 h-4" />
                )}
                <span>
                  {isSaveLoading
                    ? "Saving..."
                    : isSaved
                    ? "Saved"
                    : "Save Driver"}
                </span>
              </Button>
            )}
          </div>
          {/* Special Deals Section */}
          {driver.promotional_text && (
            <div className="mb-6 bg-[#E4E4E4] rounded-[10px] py-4 px-8 flex flex-col items-center">
              <h2 className="text-sm font-medium text-[#5318A9] mb-1">
                Special Deals:
              </h2>
              <div className="flex items-center gap-3">
                <BsStarFill className="w-5 h-5 text-black flex-shrink-0" />
                <p className="text-[21px] font-semibold text-text-primary flex-1">
                  {driver.promotional_text}
                </p>
                <BsStarFill className="w-5 h-5 text-black flex-shrink-0" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    <AuthModal
      isOpen={isAuthModalOpen}
      onClose={() => setIsAuthModalOpen(false)}
    />
    </>
  );
};

export default DriverPublicProfile;
