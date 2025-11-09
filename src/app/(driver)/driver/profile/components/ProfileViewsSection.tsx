"use client";
import React, { useEffect, useState } from "react";
import { Eye } from "lucide-react";

const ProfileViewsSection: React.FC = () => {
  const [viewsCount, setViewsCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchViews = async () => {
      try {
        const response = await fetch("/api/drivers/profile/views?period=today");
        if (response.ok) {
          const result = await response.json();
          setViewsCount(result.data?.count || 0);
        } else {
          setViewsCount(0);
        }
      } catch (error) {
        console.error("Error fetching views:", error);
        setViewsCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchViews();
  }, []);

  return (
    <div className="mb-5">
        <div className="flex items-center gap-1">
          <div className="flex-shrink-0">
            <Eye className="w-4 h-4 text-text-primary" />
          </div>
          <div className="flex-1">
            {loading ? (
              <div className="h-6 w-16 bg-gray-200 animate-pulse rounded"></div>
            ) : (
              <p className="text-sm font-medium text-text-primary">
                {viewsCount !== null ? viewsCount : 0}
              </p>
            )}
          </div>
        </div>
    </div>
  );
};

export default ProfileViewsSection;

