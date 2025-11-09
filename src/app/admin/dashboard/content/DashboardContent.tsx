import React from "react";
import { Users, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Button from "@/components/ui/global/Button";
interface StatCard {
  name: string;
  value: number;
  icon: React.ElementType;
  color: string;
}
interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  vehicle_type: string;
  profile_picture_url: string;
  created_at: string;
  hourly_rate: number;
  daily_rate: number;
  min_hours: number;
  flexible_hours_from: string;
  flexible_hours_to: string;
  available_days: string[];
  promotional_text: string;
  flat_route_specials: Array<{
    id: string;
    from: string;
    to: string;
    cost: string;
  }>;
  tlc_driver_license_url: string;
  tlc_vehicle_license_url: string;
  verified: boolean;
  active: boolean;
}
const DashboardContent = ({
  statCards,
  recentDrivers,
}: {
  statCards: StatCard[];
  recentDrivers: Driver[];
}) => {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="px-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm sm:text-base text-gray-500">
          Overview of your driver management system
        </p>
      </div>

      {/* Stats grid - Mobile optimized */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.name}
              className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-shadow duration-200"
            >
              <div className="p-4 sm:p-5">
                <div className="flex flex-col space-y-3">
                  {/* Icon */}
                  <div className="flex items-center justify-between">
                    <div className={`p-2 sm:p-3 rounded-lg ${card.color}`}>
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                    </div>
                  </div>
                  {/* Content */}
                  <div>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      {card.name}
                    </dt>
                    <dd className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">
                      {card.value}
                    </dd>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent drivers - Mobile optimized */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                Recent Registrations
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Latest driver signups
              </p>
            </div>
            <Link
              href="/admin/drivers"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View all
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Driver list */}
        {recentDrivers.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {recentDrivers.map((driver) => (
              <li
                key={driver.id}
                className="hover:bg-gray-50 transition-colors duration-150"
              >
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-start sm:items-center justify-between gap-3">
                    {/* Driver info */}
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        {driver.profile_picture_url !== null ? (
                          <Image
                            src={driver.profile_picture_url}
                            alt={`${driver.first_name} ${driver.last_name}`}
                            width={48}
                            height={48}
                            sizes="100vw"
                            className="h-10 w-10 sm:h-12 sm:w-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
                            <span className="text-xs sm:text-sm font-semibold text-white">
                              {driver.first_name[0]}
                              {driver.last_name[0]}
                            </span>
                          </div>
                        )}
                      </div>
                      {/* Name and email */}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-medium text-gray-900 truncate">
                          {driver.first_name} {driver.last_name}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500 truncate mt-0.5">
                          {driver.email || driver.phone}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 sm:hidden">
                          {new Date(driver.created_at).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          driver.verified
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {driver.verified ? "✓ Verified" : "⏳ Pending"}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          driver.active
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {driver.active ? "● Active" : "○ Inactive"}
                      </span>
                      {(driver.tlc_driver_license_url || driver.tlc_vehicle_license_url) && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-amber-100 text-amber-700">
                          📄 TLC
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Date for desktop */}
                  <div className="hidden sm:block mt-2 text-xs text-gray-500">
                    Joined{" "}
                    {new Date(driver.created_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-4 py-12 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No drivers yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding your first driver.
            </p>
            <div className="mt-6">
              <Link href="/admin/drivers">
                <Button variant="primary" className="inline-flex items-center">
                  <Users className="h-4 w-4 mr-2" />
                  View Drivers
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardContent;
