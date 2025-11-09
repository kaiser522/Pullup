import React from "react";
import Button from "@/components/ui/global/Button";
import type { RiderPost } from "@/types/public";
import { PiMapPinFill } from "react-icons/pi";
import {
  MdAirlineSeatReclineExtra,
  MdOutlineArrowRightAlt,
  MdEdit,
  MdDelete,
} from "react-icons/md";
import { ImPhone } from "react-icons/im";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";

interface RiderPostCardProps {
  post: RiderPost;
  index: number;
  onAuthRequired?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleFavorite?: (postId: string) => void;
  showFavorite?: boolean;
  isFavorited?: boolean;
  isToggleLoading?: boolean;
}

const RiderPostCard = ({
  post,
  index,
  onAuthRequired,
  onEdit,
  onDelete,
  onToggleFavorite,
  showFavorite = false,
  isFavorited = false,
  isToggleLoading = false,
}: RiderPostCardProps) => {
  const isOwnPost = post.isOwnPost || false;
  const formattedBudget =
    post.budget !== null && post.budget !== undefined
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: post.budget % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2,
        }).format(post.budget)
      : null;

  return (
    <div
      className={`card-premium flex flex-col justify-between !pt-[11.11px] !pb-[11.91px] !px-[11.67px] relative transition-all !shadow-none duration-300 ${
        index >= 2 && !showFavorite ? "blur-sm opacity-60" : ""
      }`}
    >
      <div>
        {/* Badge and Route Information */}
        <div className="mb-2">
          <div className="flex items-center justify-between mb-1 gap-2">
            <div className="flex items-center gap-1">
              {isOwnPost && (
                <span className="bg-purple-100 text-purple-700 text-[9px] font-semibold px-2 py-0.5 rounded-full">
                  My Post
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <PiMapPinFill className="w-5 h-5" />
              <span className="font-bold text-black text-base">
                {post.pickupLocation}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {isOwnPost && (onEdit || onDelete) && (
                <>
                  {onEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                      }}
                      className="text-gray-600 hover:text-purple-600 transition-colors p-1"
                      title="Edit post"
                    >
                      <MdEdit className="w-4 h-4" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      className="text-gray-600 hover:text-red-600 transition-colors p-1"
                      title="Delete post"
                    >
                      <MdDelete className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
              {showFavorite && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (isToggleLoading) {
                      return;
                    }
                    if (onToggleFavorite) {
                      onToggleFavorite(post.id);
                    } else if (onAuthRequired) {
                      onAuthRequired();
                    }
                  }}
                  className={`p-1 rounded-full transition-colors hover:bg-white shadow-sm flex items-center justify-center ${
                    isToggleLoading ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                  aria-label={
                    isFavorited ? "Remove from favorites" : "Save to favorites"
                  }
                  aria-pressed={isFavorited}
                  disabled={isToggleLoading}
                >
                  {isFavorited ? (
                    <AiFillHeart className="w-4 h-4 text-primary" />
                  ) : (
                    <AiOutlineHeart className="w-4 h-4 text-primary" />
                  )}
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MdOutlineArrowRightAlt className="w-6 h-6" />
            <span className="font-bold text-black text-base">
              to {post.destination}
            </span>
          </div>
        </div>

        {/* Ride Details */}
        <div className="mb-2">
          <p className="text-[10.72px] text-gray-700">
            {post.rideType} • {post.rideTime}
          </p>
        </div>

        {/* Rider's Message */}
        <div className="mb-4">
          <p className="text-sm font-medium text-black">
            {`"${post.notes || "Looking for a reliable ride."}"`}
          </p>
        </div>

        {formattedBudget && (
          <div className="mb-4 flex items-center gap-1">
            <RiMoneyDollarCircleFill className="w-5 h-5 text-emerald-700" />

            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 py-1 text-[10.72px] font-semibold text-emerald-700">
              Budget {formattedBudget}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          className="!bg-black !text-white !px-4 !py-2 !text-sm !font-medium !rounded-full !flex-1 !flex !items-center !justify-center !gap-2"
          onClick={onAuthRequired}
        >
          <ImPhone />
          Call
        </Button>

        {post.passengers !== null && post.passengers !== undefined && (
          <div className="bg-gray-100 rounded-full px-3 py-2 flex items-center gap-1">
            <MdAirlineSeatReclineExtra />
            <span className="text-sm font-medium text-black">
              ({post.passengers})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiderPostCard;
