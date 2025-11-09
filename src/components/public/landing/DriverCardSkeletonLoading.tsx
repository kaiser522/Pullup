import React from "react";

const DriverCardSkeletonLoading = () => {
  return (
    <div className="grid grid-cols-2 gap-2 overflow-x-auto pb-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="flex-shrink-0 card-premium !pt-[11.11px] !pb-[11.91px] !px-[11.67px] !shadow-none animate-pulse"
        >
          {/* Profile Header Skeleton */}
          <div className="flex items-center gap-2 mb-3.5">
            <div className="w-11 h-11 rounded-full bg-gray-200"></div>
            <div className="flex-1">
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-1"></div>
              <div className="h-2 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>

          {/* Vehicle Image Skeleton */}
          <div className="mb-[11.8px] h-24 bg-gray-200 rounded-lg"></div>

          {/* Flat Rates Section Skeleton */}
          <div className="mb-3">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="h-3 bg-gray-200 rounded w-20"></div>
              <div className="h-2 bg-gray-200 rounded w-12"></div>
            </div>
            <div className="space-y-1">
              <div className="h-2 bg-gray-200 rounded w-24"></div>
              <div className="h-2 bg-gray-200 rounded w-28"></div>
              <div className="h-2 bg-gray-200 rounded w-32"></div>
              <div className="h-2 bg-gray-200 rounded w-26"></div>
              <div className="h-2 bg-gray-200 rounded w-36"></div>
            </div>
          </div>

          {/* Long-Term Options Skeleton */}
          <div className="mb-3 space-y-3">
            <div className="h-3 bg-gray-200 rounded w-24"></div>
            <div className="space-y-1">
              <div className="h-2 bg-gray-200 rounded w-32"></div>
              <div className="h-2 bg-gray-200 rounded w-28"></div>
            </div>
          </div>

          {/* Vehicle Type Skeleton */}
          <div className="mb-3">
            <div className="h-3 bg-gray-200 rounded w-20"></div>
          </div>

          {/* Payment Skeleton */}
          <div className="border-b border-gray-200 pb-3 mb-3">
            <div className="h-3 bg-gray-200 rounded w-16"></div>
          </div>

          {/* Special Deals Skeleton */}
          <div className="mb-3">
            <div className="flex items-start gap-1.5 mb-1">
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-20"></div>
            </div>
            <div className="h-2 bg-gray-200 rounded w-32"></div>
          </div>

          {/* Button Skeleton */}
          <div className="h-8 bg-gray-200 rounded w-full"></div>
        </div>
      ))}
    </div>
  );
};

export default DriverCardSkeletonLoading;
