"use client";
import React, { useState } from "react";
import { UserCheck, UserX, AlertCircle, Eye, ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import Button from "@/components/ui/global/Button";
import TextInput from "@/components/ui/form/TextInput";
import Dropdown from "@/components/ui/form/Dropdown";
import Image from "next/image";
import DriverDetailDrawer from "@/components/admin/DriverDetailDrawer";
interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  vehicle_type: string;
  profile_picture_url: string;
  created_at: string;
  vehicle_picture_url: string;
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
interface StatCard {
  name: string;
  value: number;
  iconName: string;
  color: string;
}
const VerificationPageContent = ({
  pendingDrivers,
  statCards,
}: {
  pendingDrivers: Driver[];
  statCards: StatCard[];
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const driversPerPage = 10;
  
  // Filter states
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("all");
  const [tlcStatusFilter, setTlcStatusFilter] = useState("all");

  // Filter drivers based on search term and filters
  const filteredDrivers = pendingDrivers.filter((driver) => {
    // Search filter
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
      driver.first_name.toLowerCase().includes(searchLower) ||
      driver.last_name.toLowerCase().includes(searchLower) ||
      driver.email?.toLowerCase().includes(searchLower) ||
      driver.phone.includes(searchLower) ||
      driver.vehicle_type?.toLowerCase().includes(searchLower);

    // Vehicle type filter
    const matchesVehicleType = vehicleTypeFilter === "all" ||
      driver.vehicle_type === vehicleTypeFilter;

    // TLC status filter
    const hasTlcLicenses = driver.tlc_driver_license_url || driver.tlc_vehicle_license_url;
    const matchesTlcStatus = tlcStatusFilter === "all" ||
      (tlcStatusFilter === "uploaded" && hasTlcLicenses) ||
      (tlcStatusFilter === "missing" && !hasTlcLicenses);

    return matchesSearch && matchesVehicleType && matchesTlcStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredDrivers.length / driversPerPage);
  const startIndex = (currentPage - 1) * driversPerPage;
  const endIndex = startIndex + driversPerPage;
  const paginatedDrivers = filteredDrivers.slice(startIndex, endIndex);

  // Reset to first page when search term or filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, vehicleTypeFilter, tlcStatusFilter]);

  // Check if any filters are active
  const hasActiveFilters = searchTerm || vehicleTypeFilter !== "all" || tlcStatusFilter !== "all";

  // Clear all filters
  const clearAllFilters = () => {
    setSearchTerm("");
    setVehicleTypeFilter("all");
    setTlcStatusFilter("all");
    setCurrentPage(1);
  };

  const handleViewDriver = (driver: Driver) => {
    setSelectedDriver(driver);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedDriver(null);
  };

  const handleApprove = async (driverId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/verify-driver", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driverId,
          action: "approve",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to approve driver");
      }

      // Show success message (you could add a toast notification here)
      console.log("Driver approved successfully:", result.message);
      
      // Close drawer and refresh the page to show updated data
      handleCloseDrawer();
      window.location.reload(); // Simple refresh - in production you might want to use a more sophisticated state management
    } catch (error) {
      console.error("Error approving driver:", error);
      alert(`Error approving driver: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (driverId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/verify-driver", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driverId,
          action: "reject",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to reject driver");
      }

      // Show success message (you could add a toast notification here)
      console.log("Driver rejected successfully:", result.message);
      
      // Close drawer and refresh the page to show updated data
      handleCloseDrawer();
      window.location.reload(); // Simple refresh - in production you might want to use a more sophisticated state management
    } catch (error) {
      console.error("Error rejecting driver:", error);
      alert(`Error rejecting driver: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page header */}
      <div className="px-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Driver Verification
        </h1>
        <p className="mt-1 text-sm sm:text-base text-gray-500">
          Review and approve driver applications
        </p>
      </div>

      {/* Stats - Mobile optimized */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {statCards.map((card) => {
          // Map icon names to actual components
          const iconMap = {
            Clock,
            UserCheck,
            UserX,
          };
          const Icon = iconMap[card.iconName as keyof typeof iconMap];
          
          return (
            <div
              key={card.name}
              className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 hover:shadow-md transition-shadow duration-200"
            >
              <div className="p-3 sm:p-5">
                <div className="flex flex-col space-y-2">
                  <div className={`p-2 sm:p-3 rounded-lg ${card.color} w-fit`}>
                    <Icon className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      {card.name}
                    </dt>
                    <dd className="mt-0.5 sm:mt-1 text-xl sm:text-2xl font-bold text-gray-900">
                      {card.value}
                    </dd>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-4 sm:gap-4">
          {/* Search */}
          <div className="col-span-2">
            <TextInput
              id="search"
              label="Search Drivers"
              placeholder="Name, email, phone, or vehicle type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Vehicle Type Filter */}
          <div>
            <Dropdown
              id="vehicleType"
              label="Vehicle Type"
              options={[
                { value: "all", label: "All Vehicles" },
                ...Array.from(new Set(pendingDrivers.map(d => d.vehicle_type).filter(Boolean))).map(type => ({ value: type, label: type }))
              ]}
              value={vehicleTypeFilter}
              onChange={(value: string | undefined) => {
                setVehicleTypeFilter(value || "all");
                setCurrentPage(1); // Reset to first page when filter changes
              }}
            />
          </div>

          {/* TLC License Filter */}
          <div>
            <Dropdown
              id="tlcStatus"
              label="TLC Status"
              options={[
                { value: "all", label: "All" },
                { value: "uploaded", label: "TLC Uploaded" },
                { value: "missing", label: "TLC Missing" },
              ]}
              value={tlcStatusFilter}
              onChange={(value: string | undefined) => {
                setTlcStatusFilter(value || "all");
                setCurrentPage(1); // Reset to first page when filter changes
              }}
            />
          </div>

          {/* Filter Info */}
          <div className="sm:col-span-4 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              {filteredDrivers.length} of {pendingDrivers.length} pending drivers
            </div>
            {hasActiveFilters && (
              <Button
                variant="secondary"
                className="flex items-center gap-2 !w-fit !px-3 !py-1 text-xs"
                onClick={clearAllFilters}
              >
                <X className="h-3 w-3" />
                Clear All Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Drivers Table */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-4 sm:px-6 border-b border-gray-100">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            {hasActiveFilters ? 'Filtered Verifications' : 'Pending Verifications'} ({filteredDrivers.length})
          </h3>
        </div>

        {paginatedDrivers.length > 0 ? (
          <>
            {/* Mobile: Card view */}
            <div className="sm:hidden divide-y divide-gray-100">
              {paginatedDrivers.map((driver) => (
                <div key={driver.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3 mb-3">
                    {driver.profile_picture_url ? (
                      <Image
                        src={driver.profile_picture_url}
                        alt={`${driver.first_name} ${driver.last_name}`}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover border-2 border-gray-200"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <span className="text-sm font-semibold text-white">
                          {driver.first_name[0]}{driver.last_name[0]}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {driver.first_name} {driver.last_name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {driver.email || driver.phone}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {driver.vehicle_type || "N/A"}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                          ${driver.hourly_rate}/hr
                        </span>
                        {(driver.tlc_driver_license_url || driver.tlc_vehicle_license_url) && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            📄 TLC
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                      onClick={() => handleViewDriver(driver)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Review
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1 bg-green-600 hover:bg-green-700 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                      onClick={() => handleApprove(driver.id)}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1 bg-red-600 hover:bg-red-700 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                      onClick={() => handleReject(driver.id)}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Table view */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Driver
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vehicle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pricing
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      TLC Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Applied
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedDrivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {driver.profile_picture_url ? (
                              <Image
                                src={driver.profile_picture_url}
                                alt={`${driver.first_name} ${driver.last_name}`}
                                width={40}
                                height={40}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                                <span className="text-sm font-semibold text-white">
                                  {driver.first_name[0]}{driver.last_name[0]}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {driver.first_name} {driver.last_name}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {driver.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {driver.email || "N/A"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {driver.phone}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {driver.vehicle_type || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          ${driver.hourly_rate}/hr
                        </div>
                        <div className="text-sm text-gray-500">
                          ${driver.daily_rate}/day
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            driver.tlc_driver_license_url 
                              ? "bg-green-100 text-green-700" 
                              : "bg-red-100 text-red-700"
                          }`}>
                            {driver.tlc_driver_license_url ? "✓ Driver" : "✗ Driver"}
                          </span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            driver.tlc_vehicle_license_url 
                              ? "bg-green-100 text-green-700" 
                              : "bg-red-100 text-red-700"
                          }`}>
                            {driver.tlc_vehicle_license_url ? "✓ Vehicle" : "✗ Vehicle"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(driver.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          <button
                            onClick={() => handleViewDriver(driver)}
                            className="text-blue-600 hover:text-blue-700 transition-colors"
                            title="Review Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleApprove(driver.id)}
                            className="text-green-600 hover:text-green-700 transition-colors"
                            title="Approve"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleReject(driver.id)}
                            className="text-red-600 hover:text-red-700 transition-colors"
                            title="Reject"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-4 sm:px-6 border-t border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {startIndex + 1} to {Math.min(endIndex, filteredDrivers.length)} of {filteredDrivers.length} results
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="secondary"
                      className="!px-3 !py-2"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first page, last page, current page, and pages around current page
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                page === currentPage
                                  ? "bg-blue-600 text-white"
                                  : "text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {page}
                            </button>
                          );
                        } else if (
                          page === currentPage - 2 ||
                          page === currentPage + 2
                        ) {
                          return <span key={page} className="px-2 text-gray-500">...</span>;
                        }
                        return null;
                      })}
                    </div>

                    <Button
                      variant="secondary"
                      className="!px-3 !py-2"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="px-4 py-12 text-center">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-gray-300" />
              </div>
            </div>
            <h3 className="mt-4 text-sm font-medium text-gray-900">
              {hasActiveFilters ? "No drivers match your filters" : "No pending verifications"}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {hasActiveFilters ? "Try adjusting your search or filters" : "All driver applications have been reviewed."}
            </p>
            {hasActiveFilters && (
              <Button
                variant="secondary"
                className="mt-4"
                onClick={clearAllFilters}
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Driver Detail Drawer */}
      <DriverDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        driver={selectedDriver}
        onApprove={handleApprove}
        onReject={handleReject}
        isLoading={isLoading}
      />
    </div>
  );
};

export default VerificationPageContent;
