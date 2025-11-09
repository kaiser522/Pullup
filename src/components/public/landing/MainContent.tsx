"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { VEHICLE_TYPES } from "@/constant/constant";
import { AIRPORTS } from "@/constant/constant";
import DriverCard from "./DriverCard";
import DriverCardSkeletonLoading from "./DriverCardSkeletonLoading";
import RiderPostCard from "./RiderPostCard";
import RiderPostCardSkeletonLoading from "./RiderPostCardSkeletonLoading";
import FeedFilter from "./FeedFilter";
import FilterOptions from "./FilterOptions";
import DynamicTitle from "./DynamicTitle";
import { useUserStore } from "@/lib/store";
import Modal from "@/components/ui/global/Modal";
import Button from "@/components/ui/global/Button";
import { toast } from "sonner";
import SignUpCard from "./SignUpCard";
import AuthModal from "@/components/auth/AuthModal";
import type { Driver, RiderPost } from "@/types/public";
// Using custom SVG icons instead of Heroicons

type FilterType = "all" | "drivers" | "riders" | "my-posts";

const MainContent = () => {
  const [filter, setFilter] = useState<FilterType>("drivers");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [riderPosts, setRiderPosts] = useState<RiderPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [riderPostsLoading, setRiderPostsLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [favoriteDriverIds, setFavoriteDriverIds] = useState<Set<string>>(new Set());
  const [favoriteRiderPostIds, setFavoriteRiderPostIds] = useState<Set<string>>(new Set());
  const [favoriteDriverPending, setFavoriteDriverPending] = useState<Set<string>>(new Set());
  const [favoriteRiderPending, setFavoriteRiderPending] = useState<Set<string>>(new Set());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);
  const router = useRouter();

  // Filter states
  const [userLocation, setUserLocation] = useState<string>("");
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedAirports, setSelectedAirports] = useState<string[]>([]);
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);
  const [showAirportDropdown, setShowAirportDropdown] = useState(false);
  const [showVehicleDropdown, setShowVehicleDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // Authentication state from store
  const { isAuthenticated, session, role } = useUserStore();
  const currentUserId = session?.user?.id ?? null;
  const isDriver = role === "driver";
  const isRider = role === "rider";

  useEffect(() => {
    if (isAuthenticated) {
      closeAuthModal();
    }
  }, [isAuthenticated, closeAuthModal]);

  // Multi-select helper functions
  const toggleAirportSelection = (airportValue: string) => {
    if (airportValue === "") {
      setSelectedAirports([]);
      return;
    }

    const normalizedValue = airportValue.toUpperCase();

    setSelectedAirports((prev) => {
      const sanitizedPrev = prev.filter((item) => item.length > 0);

      if (sanitizedPrev.includes(normalizedValue)) {
        const newSelection = sanitizedPrev.filter((item) => item !== normalizedValue);
        return newSelection;
      }

      return [...sanitizedPrev, normalizedValue];
    });
  };

  const toggleVehicleSelection = (vehicleValue: string) => {
    setSelectedVehicles((prev) => {
      // If clicking "All" (empty value)
      if (vehicleValue === "") {
        // If "All" is already selected, deselect it (shouldn't happen in UI)
        // If "All" is not selected, select only "All" (clear all specific selections)
        return [];
      } else {
        // If clicking a specific vehicle
        if (prev.includes(vehicleValue)) {
          // Deselect this vehicle
          const newSelection = prev.filter((item) => item !== vehicleValue);
          // If no vehicles left, return empty array (which means "All")
          return newSelection;
        } else {
          // Select this vehicle (remove "All" by not including empty string)
          return [...prev.filter((item) => item !== ""), vehicleValue];
        }
      }
    });
  };

  const fetchFavoriteDriverIds = useCallback(async () => {
    if (!isAuthenticated || !currentUserId || !isRider) {
      setFavoriteDriverIds(new Set());
      return;
    }
    try {
      const { data, error } = await supabase
        .from("favorites")
        .select("driver_id")
        .eq("favorite_type", "driver")
        .eq("user_id", currentUserId);

      if (error) {
        console.error("Error fetching driver favorites:", error);
        return;
      }

      const ids = (data ?? [])
        .map((row) => row?.driver_id)
        .filter((id): id is string => Boolean(id));

      setFavoriteDriverIds(new Set(ids));
    } catch (error) {
      console.error("Error fetching driver favorites:", error);
    }
  }, [isAuthenticated, currentUserId, isRider]);

  const fetchFavoriteRiderPostIds = useCallback(async () => {
    if (!isAuthenticated || !currentUserId || !isDriver) {
      setFavoriteRiderPostIds(new Set());
      return;
    }
    try {
      const { data, error } = await supabase
        .from("favorites")
        .select("rider_post_id")
        .eq("favorite_type", "rider_post")
        .eq("user_id", currentUserId);

      if (error) {
        console.error("Error fetching rider post favorites:", error);
        return;
      }

      const ids = (data ?? [])
        .map((row) => row?.rider_post_id)
        .filter((id): id is string => Boolean(id));

      setFavoriteRiderPostIds(new Set(ids));
    } catch (error) {
      console.error("Error fetching rider post favorites:", error);
    }
  }, [isAuthenticated, currentUserId, isDriver]);

  const clearAirportSelection = () => {
    setSelectedAirports([]); // Empty array means "All" is selected
  };

  const clearVehicleSelection = () => {
    setSelectedVehicles([]); // Empty array means "All" is selected
  };

  // NYC Areas data
  const nycAreas = [
    { value: "queens", label: "Queens" },
    { value: "brooklyn", label: "Brooklyn" },
    { value: "manhattan", label: "Manhattan" },
    { value: "bronx", label: "The Bronx" },
    { value: "staten-island", label: "Staten Island" },
    { value: "long-island", label: "Long Island" },
  ];

  // Location helper functions
  const toggleLocationSelection = (areaValue: string) => {
    setSelectedLocations((prev) =>
      prev.includes(areaValue)
        ? prev.filter((item) => item !== areaValue)
        : [...prev, areaValue]
    );
  };

  const clearLocationSelection = () => {
    setSelectedLocations([]);
    setUserLocation("");
  };

  const handleAutoLocation = (location: string) => {
    setUserLocation(location);
    // Auto-select the corresponding area if it matches
    const matchingArea = nycAreas.find(
      (area) =>
        area.label.toLowerCase().includes(location.toLowerCase()) ||
        location.toLowerCase().includes(area.label.toLowerCase())
    );
    if (matchingArea && !selectedLocations.includes(matchingArea.value)) {
      setSelectedLocations((prev) => [...prev, matchingArea.value]);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".dropdown-container")) {
        setShowAirportDropdown(false);
        setShowVehicleDropdown(false);
        setShowLocationDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const { data, error } = await supabase
          .from("drivers")
          .select(
            "id, first_name, last_name, vehicle_type, profile_picture_url, vehicle_photo_urls, verified, hourly_rate, daily_rate, min_hours, flexible_hours_from, flexible_hours_to, flat_route_specials, distance_rates, promotional_text, location, payment_methods, wheelchair_available, luggage_available, offers_airport_runs, airport_list"
          )
          .eq("active", true);

        if (error) {
          console.error("Error fetching drivers:", error);
        } else {
          console.log(data, "data");
          setDrivers(data || []);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  // Helper function to format ride type
  const formatRideType = (rideType: string): string => {
    const typeMap: Record<string, string> = {
      one_time: "One-Time Ride",
      round_trip: "Round Trip",
      daily_commute: "Daily Commute",
    };
    return typeMap[rideType] || rideType;
  };

  // Helper function to format date/time
  const formatDateTime = (dateTime: string | null): string => {
    if (!dateTime) return "Flexible";
    try {
      const date = new Date(dateTime);
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Check if it's today
      if (date.toDateString() === now.toDateString()) {
        return `Today at ${date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}`;
      }

      // Check if it's tomorrow
      if (date.toDateString() === tomorrow.toDateString()) {
        return `Tomorrow at ${date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}`;
      }

      // Otherwise show the date
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return "Flexible";
    }
  };

  // Fetch rider posts when filter changes to riders or my-posts
  useEffect(() => {
    const fetchRiderPosts = async () => {
      if (filter === "riders" || filter === "my-posts") {
        setRiderPostsLoading(true);
        try {
          let query = supabase
            .from("rider_posts")
            .select(
              `
              id,
              pickup_location,
              destination,
              ride_type,
              phone,
              notes,
              status,
              created_at,
              date_time,
              passengers,
              luggage,
              budget,
              user_id
            `
            );

          // If "my-posts" filter, only get current user's posts
          if (filter === "my-posts") {
            if (!currentUserId) {
              setRiderPosts([]);
              setRiderPostsLoading(false);
              return;
            }
            query = query.eq("user_id", currentUserId);
          } else {
            // For "riders" filter, only show open posts
            query = query.eq("status", "open");
          }

          const { data: postsData, error: postsError } = await query
            .order("created_at", { ascending: false })
            .limit(20);

          if (postsError) {
            console.error("Error fetching rider posts:", postsError);
            setRiderPosts([]);
          } else if (postsData && postsData.length > 0) {
            // Get unique user IDs
            const userIds = [...new Set(postsData.map((post) => post.user_id))];

            // Fetch rider information for these user IDs
            // Note: This might be restricted by RLS, so we'll handle errors gracefully
            const { data: ridersData } = await supabase
              .from("riders")
              .select("user_id, first_name, last_name")
              .in("user_id", userIds);

            // Create a map of user_id to rider info
            const ridersMap = new Map();
            if (ridersData) {
              ridersData.forEach((rider) => {
                ridersMap.set(rider.user_id, rider);
              });
            }

            // Map database fields to component interface
            const mappedPosts: RiderPost[] = postsData.map((post) => {
              const rider = ridersMap.get(post.user_id);
              const firstName = rider?.first_name || "";
              const lastName = rider?.last_name || "";
              const userDisplay =
                firstName && lastName
                  ? `${firstName} ${lastName[0]}.`
                  : "User";
              const isOwnPost = currentUserId === post.user_id;
              const budgetValue =
                post.budget === null || post.budget === undefined || post.budget === ""
                  ? null
                  : Number(post.budget);

              return {
                id: post.id,
                pickupLocation: post.pickup_location,
                destination: post.destination,
                rideType: formatRideType(post.ride_type),
                rideTime: formatDateTime(post.date_time),
                phoneNumber: post.phone,
                notes: post.notes || undefined,
                user: userDisplay,
                passengers: post.passengers || null,
                budget: budgetValue !== null && Number.isNaN(budgetValue) ? null : budgetValue,
                createdAt: post.created_at,
                userId: post.user_id,
                isOwnPost,
              };
            });

            setRiderPosts(mappedPosts);
          } else {
            setRiderPosts([]);
          }
        } catch (error) {
          console.error("Error fetching rider posts:", error);
          setRiderPosts([]);
        } finally {
          setRiderPostsLoading(false);
        }
      } else {
        // Clear posts when filter is not "riders" or "my-posts"
        setRiderPosts([]);
      }
    };

    fetchRiderPosts();
  }, [filter, currentUserId]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".dropdown-container")) {
        setShowAirportDropdown(false);
        setShowVehicleDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setFavoriteDriverIds(new Set());
      setFavoriteRiderPostIds(new Set());
      return;
    }

    if (isRider) {
      fetchFavoriteDriverIds();
    } else {
      setFavoriteDriverIds(new Set());
    }

    if (isDriver) {
      fetchFavoriteRiderPostIds();
    } else {
      setFavoriteRiderPostIds(new Set());
    }
  }, [
    isAuthenticated,
    isDriver,
    isRider,
    fetchFavoriteDriverIds,
    fetchFavoriteRiderPostIds,
  ]);

  // Get user location
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();
          handleAutoLocation(data.locality || "Unknown Location");
        } catch (error) {
          console.error("Error getting location:", error);
          setUserLocation("Location unavailable");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        setUserLocation("Location unavailable");
        setLocationLoading(false);
      }
    );
  };

  // Airport options
  const airports = [
    { value: "", label: "All" },
    ...AIRPORTS.map((airport) => ({
      value: airport.code,
      label: airport.label,
    })),
  ];

  // Vehicle types
  const vehicleTypes = [
    { value: "", label: "All" },
    ...VEHICLE_TYPES.map((vehicle) => ({
      value: vehicle.toLowerCase(),
      label: vehicle,
    })),
  ];

  // Helper function to check if driver location matches selected locations
  const matchesLocationFilter = (driverLocation: string | undefined): boolean => {
    if (selectedLocations.length === 0) {
      return true; // No location filter selected, show all
    }

    if (!driverLocation) {
      return false; // Driver has no location, exclude if location filter is active
    }

    // Normalize location for comparison
    const normalizedDriverLocation = driverLocation.toLowerCase();

    // Check if driver's location matches any selected area
    return selectedLocations.some((selectedArea) => {
      const area = nycAreas.find((a) => a.value === selectedArea);
      if (!area) return false;

      // Check if driver location contains or matches the area name
      const areaName = area.label.toLowerCase();
      return (
        normalizedDriverLocation.includes(areaName) ||
        areaName.includes(normalizedDriverLocation) ||
        // Check for borough-specific location matching
        (selectedArea === "queens" && normalizedDriverLocation.includes("queens")) ||
        (selectedArea === "brooklyn" && normalizedDriverLocation.includes("brooklyn")) ||
        (selectedArea === "manhattan" && normalizedDriverLocation.includes("manhattan")) ||
        (selectedArea === "bronx" && normalizedDriverLocation.includes("bronx")) ||
        (selectedArea === "staten-island" && normalizedDriverLocation.includes("staten island"))
      );
    });
  };

  const handleToggleFavoriteDriver = async (driverId: string) => {
    if (!isAuthenticated || !currentUserId) {
      openAuthModal();
      return;
    }

    if (!isRider) {
      toast.info("Switch to a rider account to save drivers.");
      return;
    }

    if (favoriteDriverPending.has(driverId)) {
      return;
    }

    setFavoriteDriverPending((prev) => {
      const next = new Set(prev);
      next.add(driverId);
      return next;
    });

    const isFavorited = favoriteDriverIds.has(driverId);

    try {
      if (isFavorited) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", currentUserId)
          .eq("favorite_type", "driver")
          .eq("driver_id", driverId);

        if (error) {
          throw error;
        }

        setFavoriteDriverIds((prev) => {
          const next = new Set(prev);
          next.delete(driverId);
          return next;
        });
        toast.success("Driver removed from favorites");
      } else {
        const { error } = await supabase.from("favorites").insert({
          user_id: currentUserId,
          favorite_type: "driver",
          driver_id: driverId,
        });

        if (error) {
          throw error;
        }

        setFavoriteDriverIds((prev) => {
          const next = new Set(prev);
          next.add(driverId);
          return next;
        });
        toast.success("Driver added to favorites");
      }
    } catch (error) {
      console.error("Favorite driver toggle error:", error);
      toast.error("Unable to update favorites. Please try again.");
      await fetchFavoriteDriverIds();
    } finally {
      setFavoriteDriverPending((prev) => {
        const next = new Set(prev);
        next.delete(driverId);
        return next;
      });
    }
  };

  const handleToggleFavoriteRiderPost = async (postId: string) => {
    if (!isAuthenticated || !currentUserId) {
      openAuthModal();
      return;
    }

    if (!isDriver) {
      toast.info("Switch to a driver account to save rider posts.");
      return;
    }

    if (favoriteRiderPending.has(postId)) {
      return;
    }

    setFavoriteRiderPending((prev) => {
      const next = new Set(prev);
      next.add(postId);
      return next;
    });

    const isFavorited = favoriteRiderPostIds.has(postId);

    try {
      if (isFavorited) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", currentUserId)
          .eq("favorite_type", "rider_post")
          .eq("rider_post_id", postId);

        if (error) {
          throw error;
        }

        setFavoriteRiderPostIds((prev) => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
        toast.success("Ride request removed from favorites");
      } else {
        const { error } = await supabase.from("favorites").insert({
          user_id: currentUserId,
          favorite_type: "rider_post",
          rider_post_id: postId,
        });

        if (error) {
          throw error;
        }

        setFavoriteRiderPostIds((prev) => {
          const next = new Set(prev);
          next.add(postId);
          return next;
        });
        toast.success("Ride request added to favorites");
      }
    } catch (error) {
      console.error("Favorite rider post toggle error:", error);
      toast.error("Unable to update favorites. Please try again.");
      await fetchFavoriteRiderPostIds();
    } finally {
      setFavoriteRiderPending((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  };

  // Filter drivers based on selected criteria
  const filteredDrivers = drivers.filter((driver) => {
    // Filter by vehicle type (multi-select)
    if (selectedVehicles.length > 0) {
      const driverVehicleType = driver.vehicle_type?.toLowerCase();
      if (!driverVehicleType || !selectedVehicles.includes(driverVehicleType)) {
        return false;
      }
    }

    // Filter by location
    if (!matchesLocationFilter(driver.location ?? undefined)) {
      return false;
    }

    if (selectedAirports.length > 0) {
      if (!driver.offers_airport_runs) {
        return false;
      }

      const driverAirports = Array.isArray(driver.airport_list)
        ? driver.airport_list
            .map((code) => (code ?? "").toString().toUpperCase())
            .filter((code) => code.length > 0)
        : [];

      if (driverAirports.length === 0) {
        return false;
      }

      const matchesAllSelected = selectedAirports.every((airportCode) =>
        driverAirports.includes(airportCode.toUpperCase())
      );

      if (!matchesAllSelected) {
        return false;
      }
    }

    return true;
  });

  // Handle authentication prompt
  const handleAuthRequired = () => {
    if (!isAuthenticated) {
      openAuthModal();
    }
  };

  // Handle delete post - open confirmation modal
  const handleDeletePost = (postId: string) => {
    setPostToDelete(postId);
    setDeleteModalOpen(true);
  };

  // Confirm and execute delete
  const confirmDeletePost = async () => {
    if (!postToDelete) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("rider_posts")
        .delete()
        .eq("id", postToDelete);

      if (error) {
        console.error("Error deleting post:", error);
        toast.error("Failed to delete post. Please try again.");
      } else {
        // Remove post from state
        setRiderPosts((prev) => prev.filter((post) => post.id !== postToDelete));
        toast.success("Post deleted successfully");
        setDeleteModalOpen(false);
        setPostToDelete(null);

        // If we're on "My Posts" filter and no posts left, we could optionally switch filter
        // For now, just leave the empty state
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error("Failed to delete post. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setPostToDelete(null);
  };

  // Handle edit post - navigate to edit page or open modal
  const handleEditPost = (post: RiderPost) => {
    // Navigate to rider post form with edit mode
    router.push(`/rider/rider-post?edit=${post.id}`);
  };

  // Show blur effect and signup card only if not authenticated and there are more than 2 posts
  // Don't show blur/signup for "my-posts" filter
  const shouldShowBlurAndSignup = !isAuthenticated && riderPosts.length > 2 && filter !== "my-posts";

  // For now, only show drivers since rider posts don't exist yet
  const shouldShowDrivers = filter === "all" || filter === "drivers";
  const shouldShowRiderPosts = filter === "riders" || filter === "my-posts";

  return (
    <div className="w-full">
      {/* Filter Bar */}
      <div className="container-premium pt-6">
        <FeedFilter filter={filter} onFilterChange={setFilter} />
        {/* Filter Options */}
        {shouldShowDrivers && (
          <FilterOptions
            selectedAirports={selectedAirports}
            showAirportDropdown={showAirportDropdown}
            onToggleAirportDropdown={() =>
              setShowAirportDropdown(!showAirportDropdown)
            }
            onToggleAirportSelection={toggleAirportSelection}
            onClearAirportSelection={clearAirportSelection}
            airports={airports}
            selectedLocations={selectedLocations}
            userLocation={userLocation}
            showLocationDropdown={showLocationDropdown}
            locationLoading={locationLoading}
            onToggleLocationDropdown={() =>
              setShowLocationDropdown(!showLocationDropdown)
            }
            onToggleLocationSelection={toggleLocationSelection}
            onClearLocationSelection={clearLocationSelection}
            onGetUserLocation={getUserLocation}
            nycAreas={nycAreas}
            selectedVehicles={selectedVehicles}
            showVehicleDropdown={showVehicleDropdown}
            onToggleVehicleDropdown={() =>
              setShowVehicleDropdown(!showVehicleDropdown)
            }
            onToggleVehicleSelection={toggleVehicleSelection}
            onClearVehicleSelection={clearVehicleSelection}
            vehicleTypes={vehicleTypes}
          />
        )}

        {/* Dynamic Title based on selected filters */}
        {shouldShowDrivers && (
          <DynamicTitle
            selectedAirports={selectedAirports}
            selectedLocations={selectedLocations}
            selectedVehicles={selectedVehicles}
            userLocation={userLocation}
            airports={airports}
            nycAreas={nycAreas}
            vehicleTypes={vehicleTypes}
          />
        )}
      </div>
      <div className="px-2 max-w-[1200px] mx-auto">
        {/* Drivers List - Horizontal Scrollable */}
        {shouldShowDrivers && (
          <>
            {loading ? (
              <DriverCardSkeletonLoading />
            ) : (
              <div
                className={`grid ${
                  filteredDrivers.length > 0 ? "grid-cols-2" : "grid-cols-1"
                }  gap-2 overflow-x-auto pb-4 relative`}
              >
                {filteredDrivers.map((driver) => (
                  <DriverCard
                    key={driver.id}
                    driver={driver}
                    onAuthRequired={handleAuthRequired}
                    onToggleFavorite={handleToggleFavoriteDriver}
                    isFavorited={favoriteDriverIds.has(driver.id)}
                    isToggleLoading={favoriteDriverPending.has(driver.id)}
                    canFavorite={!isAuthenticated || isRider}
                  />
                ))}

                {/* No drivers message */}
                {filteredDrivers.length === 0 && (
                  <div className="flex-shrink-0 w-full text-center py-12 text-gray-500">
                    {drivers.length === 0
                      ? "No drivers available at the moment"
                      : "No drivers match your current filters"}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Rider Posts Section - with blur effect and signup card */}
        {shouldShowRiderPosts && (
          <div className="relative">
            {riderPostsLoading ? (
              <RiderPostCardSkeletonLoading />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 overflow-x-auto pb-4">
                  {riderPosts.map((post, index) => (
                    <RiderPostCard
                      key={post.id}
                      post={post}
                      index={shouldShowBlurAndSignup && index >= 2 ? index : -1}
                      onAuthRequired={handleAuthRequired}
                      onEdit={post.isOwnPost ? () => handleEditPost(post) : undefined}
                      onDelete={post.isOwnPost ? () => handleDeletePost(post.id) : undefined}
                      showFavorite={isDriver}
                      onToggleFavorite={handleToggleFavoriteRiderPost}
                      isFavorited={favoriteRiderPostIds.has(post.id)}
                      isToggleLoading={favoriteRiderPending.has(post.id)}
                    />
                  ))}
                </div>

                {/* Signup overlay for rider posts 3+ - only show if not authenticated */}
                {shouldShowBlurAndSignup && <SignUpCard />}
              </>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={cancelDelete}
        title="Delete Ride Request"
        closeOnBackdrop={!isDeleting}
        showCloseButton={!isDeleting}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Are you sure you want to delete this ride request? This action cannot be undone.
          </p>
          <div className="flex items-center gap-3 justify-end pt-4">
            <Button
              variant="secondary"
              onClick={cancelDelete}
              disabled={isDeleting}
              className="px-4"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={confirmDeletePost}
              disabled={isDeleting}
              className="px-4 !bg-red-600 hover:!bg-red-700"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>

      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
    </div>
  );
};

export default MainContent;
