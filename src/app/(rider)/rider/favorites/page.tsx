"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUserStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import DriverCard from "@/components/public/landing/DriverCard";
import DriverCardSkeletonLoading from "@/components/public/landing/DriverCardSkeletonLoading";
import type { Driver } from "@/types/public";
import { toast } from "sonner";

const RiderFavoritesContent = () => {
  const { session } = useUserStore();
  const currentUserId = session?.user?.id ?? null;
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [favoriteDriverIds, setFavoriteDriverIds] = useState<Set<string>>(
    new Set()
  );
  const [pendingDriverIds, setPendingDriverIds] = useState<Set<string>>(
    new Set()
  );
  const [isLoading, setIsLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!currentUserId) {
      setDrivers([]);
      setFavoriteDriverIds(new Set());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const { data: favoriteRows, error: favoritesError } = await supabase
        .from("favorites")
        .select("driver_id, created_at")
        .eq("favorite_type", "driver")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: false });

      if (favoritesError) {
        throw favoritesError;
      }

      const driverIds = (favoriteRows ?? [])
        .map((row) => row?.driver_id)
        .filter((id): id is string => Boolean(id));

      setFavoriteDriverIds(new Set(driverIds));

      if (driverIds.length === 0) {
        setDrivers([]);
        setIsLoading(false);
        return;
      }

      const { data: driverRows, error: driversError } = await supabase
        .from("drivers")
        .select(
          "id, first_name, last_name, vehicle_type, profile_picture_url, vehicle_photo_urls, verified, hourly_rate, daily_rate, min_hours, flexible_hours_from, flexible_hours_to, flat_route_specials, distance_rates, promotional_text, location, payment_methods, wheelchair_available, luggage_available"
        )
        .in("id", driverIds);

      if (driversError) {
        throw driversError;
      }

      const driverMap = new Map<string, Driver>(
        (driverRows ?? []).map((driver) => [driver.id, driver as Driver])
      );

      const orderedDrivers = driverIds
        .map((id) => driverMap.get(id))
        .filter((driver): driver is Driver => Boolean(driver));

      setDrivers(orderedDrivers);
    } catch (error) {
      console.error("Failed to load favorite drivers:", error);
      toast.error("Unable to load favorites. Please try again.");
      setDrivers([]);
      setFavoriteDriverIds(new Set());
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const hasFavorites = useMemo(() => drivers.length > 0, [drivers.length]);

  const handleToggleFavoriteDriver = async (driverId: string) => {
    if (!currentUserId || pendingDriverIds.has(driverId)) {
      return;
    }

    setPendingDriverIds((prev) => {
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

        toast.success("Driver added to favorites");
      }

      await loadFavorites();
    } catch (error) {
      console.error("Failed to update favorite driver:", error);
      toast.error("Unable to update favorites. Please try again.");
    } finally {
      setPendingDriverIds((prev) => {
        const next = new Set(prev);
        next.delete(driverId);
        return next;
      });
    }
  };

  return (
    <div className="container-premium pt-6">
      <section className="max-w-3xl mx-auto mb-6">
        <h1 className="title3 mb-2">Saved Drivers</h1>
        <p className="text-text-label text-sm">
          Drivers you have added to your favorites appear here for quick access.
        </p>
      </section>

      {isLoading ? (
        <DriverCardSkeletonLoading />
      ) : hasFavorites ? (
        <div className="grid grid-cols-2 gap-1">
          {drivers.map((driver) => (
            <DriverCard
              key={driver.id}
              driver={driver}
              onToggleFavorite={handleToggleFavoriteDriver}
              isFavorited={favoriteDriverIds.has(driver.id)}
              isToggleLoading={pendingDriverIds.has(driver.id)}
              canFavorite
            />
          ))}
        </div>
      ) : (
        <div className="card-premium max-w-2xl mx-auto text-center py-12">
          <h2 className="text-lg font-semibold text-text-primary mb-2">
            No favorites yet
          </h2>
          <p className="text-text-label text-sm">
            Start exploring drivers on the Pull-Up feed and tap the heart icon
            to save them here.
          </p>
        </div>
      )}
    </div>
  );
};

const RiderFavoritesPage = () => {
  return <RiderFavoritesContent />;
};

export default RiderFavoritesPage;
