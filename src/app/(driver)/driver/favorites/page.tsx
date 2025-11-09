"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUserStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import RiderPostCard from "@/components/public/landing/RiderPostCard";
import RiderPostCardSkeletonLoading from "@/components/public/landing/RiderPostCardSkeletonLoading";
import type { RiderPost } from "@/types/public";
import { toast } from "sonner";

interface RiderPostRow {
  id: string;
  pickup_location: string;
  destination: string;
  ride_type: string;
  phone: string;
  notes: string | null;
  status: string;
  created_at: string;
  date_time: string | null;
  passengers: number | null;
  budget: number | string | null;
  user_id: string | null;
}

const formatRideType = (rideType: string): string => {
  const typeMap: Record<string, string> = {
    one_time: "One-Time Ride",
    round_trip: "Round Trip",
    daily_commute: "Daily Commute",
  };
  return typeMap[rideType] || rideType;
};

const formatDateTime = (dateTime: string | null): string => {
  if (!dateTime) return "Flexible";
  try {
    const date = new Date(dateTime);
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === now.toDateString()) {
      return `Today at ${date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })}`;
    }

    if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow at ${date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })}`;
    }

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

const DriverFavoritesContent = () => {
  const { session } = useUserStore();
  const currentUserId = session?.user?.id ?? null;
  const [riderPosts, setRiderPosts] = useState<RiderPost[]>([]);
  const [favoritePostIds, setFavoritePostIds] = useState<Set<string>>(
    new Set()
  );
  const [pendingPostIds, setPendingPostIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!currentUserId) {
      setRiderPosts([]);
      setFavoritePostIds(new Set());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const { data: favoriteRows, error: favoritesError } = await supabase
        .from("favorites")
        .select("rider_post_id, created_at")
        .eq("favorite_type", "rider_post")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: false });

      if (favoritesError) {
        throw favoritesError;
      }

      const postIds = (favoriteRows ?? [])
        .map((row) => row?.rider_post_id)
        .filter((id): id is string => Boolean(id));

      setFavoritePostIds(new Set(postIds));

      if (postIds.length === 0) {
        setRiderPosts([]);
        setIsLoading(false);
        return;
      }

      const { data: postsData, error: postsError } = await supabase
        .from("rider_posts")
        .select(
          "id, pickup_location, destination, ride_type, phone, notes, status, created_at, date_time, passengers, budget, user_id"
        )
        .in("id", postIds);

      if (postsError) {
        throw postsError;
      }

      const riderIds = Array.from(
        new Set(
          (postsData ?? [])
            .map((post) => post.user_id)
            .filter((id): id is string => Boolean(id))
        )
      );

      const ridersMap = new Map<
        string,
        { first_name: string; last_name: string }
      >();

      if (riderIds.length > 0) {
        const { data: ridersData, error: ridersError } = await supabase
          .from("riders")
          .select("user_id, first_name, last_name")
          .in("user_id", riderIds);

        if (ridersError) {
          throw ridersError;
        }

        (ridersData ?? []).forEach((rider) => {
          ridersMap.set(rider.user_id, {
            first_name: rider.first_name,
            last_name: rider.last_name,
          });
        });
      }

      const mappedPosts = (postsData ?? []).map((post: RiderPostRow) => {
        const rider = post.user_id ? ridersMap.get(post.user_id) : null;
        const firstName = rider?.first_name ?? "";
        const lastName = rider?.last_name ?? "";
        const userDisplay =
          firstName && lastName
            ? `${firstName} ${lastName.charAt(0)}.`
            : firstName || "User";

        const parsedBudget =
          post.budget === null || post.budget === undefined
            ? null
            : Number(post.budget);
        const budget =
          parsedBudget !== null && Number.isFinite(parsedBudget)
            ? parsedBudget
            : null;

        return {
          id: post.id,
          pickupLocation: post.pickup_location,
          destination: post.destination,
          rideType: formatRideType(post.ride_type),
          rideTime: formatDateTime(post.date_time),
          phoneNumber: post.phone,
          notes: post.notes ?? undefined,
          user: userDisplay,
          passengers: post.passengers ?? null,
          budget: budget ?? null,
          createdAt: post.created_at,
          userId: post.user_id ?? undefined,
          isOwnPost: post.user_id === currentUserId,
        } satisfies RiderPost;
      });

      const postMap = new Map<string, RiderPost>(
        mappedPosts.map((post) => [post.id, post])
      );

      const orderedPosts = postIds
        .map((id) => postMap.get(id))
        .filter((post): post is RiderPost => Boolean(post));

      setRiderPosts(orderedPosts);
    } catch (error) {
      console.error("Failed to load favorite rider posts:", error);
      toast.error("Unable to load favorites. Please try again.");
      setRiderPosts([]);
      setFavoritePostIds(new Set());
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const hasFavorites = useMemo(
    () => riderPosts.length > 0,
    [riderPosts.length]
  );

  const handleToggleFavoritePost = async (postId: string) => {
    if (!currentUserId || pendingPostIds.has(postId)) {
      return;
    }

    setPendingPostIds((prev) => {
      const next = new Set(prev);
      next.add(postId);
      return next;
    });

    const isFavorited = favoritePostIds.has(postId);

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

        toast.success("Ride request added to favorites");
      }

      await loadFavorites();
    } catch (error) {
      console.error("Failed to update favorite rider post:", error);
      toast.error("Unable to update favorites. Please try again.");
    } finally {
      setPendingPostIds((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  };

  return (
    <div className="container-premium pt-6">
      <section className="max-w-3xl mx-auto mb-6">
        <h1 className="title3 mb-2">Saved Rider Posts</h1>
        <p className="text-text-label text-sm">
          Keep track of rider requests you are interested in. Favorite posts to
          revisit them quickly.
        </p>
      </section>

      {isLoading ? (
        <RiderPostCardSkeletonLoading />
      ) : hasFavorites ? (
        <div className="grid grid-cols-2 gap-1">
          {riderPosts.map((post, index) => (
            <RiderPostCard
              key={post.id}
              post={post}
              index={index}
              showFavorite
              onToggleFavorite={handleToggleFavoritePost}
              isFavorited={favoritePostIds.has(post.id)}
              isToggleLoading={pendingPostIds.has(post.id)}
            />
          ))}
        </div>
      ) : (
        <div className="card-premium max-w-2xl mx-auto text-center py-12">
          <h2 className="text-lg font-semibold text-text-primary mb-2">
            No favorites yet
          </h2>
          <p className="text-text-label text-sm">
            Browse rider posts on the Pull-Up feed and tap the heart icon to
            save the ones you want to follow up on.
          </p>
        </div>
      )}
    </div>
  );
};

const DriverFavoritesPage = () => {
  return <DriverFavoritesContent />;
};

export default DriverFavoritesPage;
