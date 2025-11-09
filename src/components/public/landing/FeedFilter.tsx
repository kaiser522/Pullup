"use client";

import React from "react";
import Button from "@/components/ui/global/Button";
import { useUserStore } from "@/lib/store";

type FilterType = "all" | "drivers" | "riders" | "my-posts";

interface FeedFilterProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const FeedFilter: React.FC<FeedFilterProps> = ({ filter, onFilterChange }) => {
  const { isAuthenticated, role } = useUserStore();
  const isRider = isAuthenticated && role === "rider";

  return (
    <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
      <div className="flex items-center gap-2">
        <h2 className="text-md font-bold">Feed:</h2>
        <Button
          onClick={() => onFilterChange("drivers")}
          variant="secondary"
          className={`!w-auto !rounded-full !px-5 !py-2 text-[10px] font-medium ${
            filter === "drivers"
              ? "!bg-gray-200 !text-black"
              : "!bg-transparent !text-gray-500 hover:!bg-gray-50"
          }`}
          style={{ boxShadow: "none" }}
        >
          Drivers
        </Button>
        <Button
          onClick={() => onFilterChange("riders")}
          variant="secondary"
          className={`!w-auto !rounded-full !px-5 !py-2 text-[10px] font-medium ${
            filter === "riders"
              ? "!bg-gray-200 !text-black"
              : "!bg-transparent !text-gray-500 hover:!bg-gray-50"
          }`}
          style={{ boxShadow: "none" }}
        >
          Rider Posts
        </Button>
        {isRider && (
          <Button
            onClick={() => onFilterChange("my-posts")}
            variant="secondary"
            className={`!w-auto !rounded-full !px-5 !py-2 text-[10px] font-medium ${
              filter === "my-posts"
                ? "!bg-gray-200 !text-black"
                : "!bg-transparent !text-gray-500 hover:!bg-gray-50"
            }`}
            style={{ boxShadow: "none" }}
          >
            My Posts
          </Button>
        )}
      </div>
    </div>
  );
};

export default FeedFilter;
