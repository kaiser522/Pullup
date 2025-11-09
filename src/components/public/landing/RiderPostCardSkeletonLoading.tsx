import React from "react";

const RiderPostCardSkeletonLoading = () => {
  return (
    <div className="grid grid-cols-2 gap-2 overflow-x-auto pb-4">
      {/* Placeholder rider posts - you can replace these with actual rider post data */}
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className={`flex-shrink-0 card-premium !p-3 !shadow-none relative transition-all duration-300 ${
            i >= 3 ? "blur-sm opacity-60" : ""
          }`}
        >
          <div className="flex items-center gap-2 mb-3.5">
            <div className="w-11 h-11 rounded-full bg-gray-200"></div>
            <div className="flex-1">
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-1"></div>
              <div className="h-2 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
          <div className="mb-3 h-24 bg-gray-200 rounded-lg"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded w-full"></div>
            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RiderPostCardSkeletonLoading;
