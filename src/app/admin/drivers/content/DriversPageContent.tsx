"use client";
import React, { useState } from "react";
import { Search, Eye, Edit, Trash2, Download, X } from "lucide-react";
import Button from "@/components/ui/global/Button";
import TextInput from "@/components/ui/form/TextInput";
import Dropdown from "@/components/ui/form/Dropdown";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  vehicle_type: string;
  profile_picture_url: string;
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
  created_at: string;
}

const DriversPageContent = ({
  drivers,
}: {
  drivers: Driver[];
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [verificationFilter, setVerificationFilter] = useState(searchParams.get('verified') || 'all');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState(searchParams.get('vehicle') || 'all');

  // Get unique vehicle types for filter
  const vehicleTypes = Array.from(new Set(drivers.map(driver => driver.vehicle_type).filter(Boolean)));

  // Filter drivers based on current filters
  const filteredDrivers = drivers.filter((driver) => {
    // Search filter
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
      driver.first_name.toLowerCase().includes(searchLower) ||
      driver.last_name.toLowerCase().includes(searchLower) ||
      driver.email?.toLowerCase().includes(searchLower) ||
      driver.phone.includes(searchLower);

    // Status filter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && driver.active) ||
      (statusFilter === 'inactive' && !driver.active);

    // Verification filter
    const matchesVerification = verificationFilter === 'all' ||
      (verificationFilter === 'verified' && driver.verified) ||
      (verificationFilter === 'pending' && !driver.verified);

    // Vehicle type filter
    const matchesVehicle = vehicleTypeFilter === 'all' ||
      driver.vehicle_type === vehicleTypeFilter;

    return matchesSearch && matchesStatus && matchesVerification && matchesVehicle;
  });

  // Update URL when filters change
  const updateURL = (newParams: Record<string, string>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value && value !== 'all') {
        current.set(key, value);
      } else {
        current.delete(key);
      }
    });

    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`/admin/drivers${query}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    updateURL({ search: value });
  };

  const handleStatusChange = (value: string | undefined) => {
    const status = value || 'all';
    setStatusFilter(status);
    updateURL({ status });
  };

  const handleVerificationChange = (value: string | undefined) => {
    const verified = value || 'all';
    setVerificationFilter(verified);
    updateURL({ verified });
  };

  const handleVehicleTypeChange = (value: string | undefined) => {
    const vehicle = value || 'all';
    setVehicleTypeFilter(vehicle);
    updateURL({ vehicle });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setVerificationFilter('all');
    setVehicleTypeFilter('all');
    router.push('/admin/drivers');
  };

  const hasActiveFilters = searchTerm || statusFilter !== 'all' || verificationFilter !== 'all' || vehicleTypeFilter !== 'all';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page header - Mobile optimized */}
      <div className="flex justify-between items-center gap-3">
        <div className="px-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Drivers
          </h1>
          <p className="mt-1 text-sm sm:text-base text-gray-500">
            Manage all registered drivers
          </p>
        </div>
        <Button
          variant="primary"
          className="flex items-center justify-center gap-2 !w-fit !px-4 !py-2"
        >
          <Download className="h-4 w-4" />
          <span className="text-sm font-medium">Export</span>
        </Button>
      </div>

      {/* Filters - Mobile optimized */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-5 sm:gap-4">
          {/* Search */}
          <div className="col-span-2">
            <TextInput
              id="search"
              label="Search"
              name="search"
              placeholder="Name, email, or phone..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>

          {/* Status */}
          <div>
            <Dropdown
              onChange={handleStatusChange}
              id="status"
              label="Status"
              options={[
                { value: "all", label: "All Status" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
              value={statusFilter}
            />
          </div>

          {/* Verification */}
          <div>
            <Dropdown
              id="verified"
              label="Verification"
              options={[
                { value: "all", label: "All" },
                { value: "verified", label: "Verified" },
                { value: "pending", label: "Pending" },
              ]}
              value={verificationFilter}
              onChange={handleVerificationChange}
            />
          </div>

          {/* Vehicle Type */}
          <div>
            <Dropdown
              id="vehicle"
              label="Vehicle Type"
              options={[
                { value: "all", label: "All Vehicles" },
                ...vehicleTypes.map(type => ({ value: type, label: type }))
              ]}
              value={vehicleTypeFilter}
              onChange={handleVehicleTypeChange}
            />
          </div>

          {/* Filter Actions */}
          <div className="sm:col-span-5 flex gap-2">
            {hasActiveFilters && (
              <Button
                variant="secondary"
                className="flex items-center justify-center gap-2 !w-fit !px-4 !py-2"
                onClick={clearFilters}
              >
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            )}
            <div className="text-sm text-gray-500 flex items-center">
              {filteredDrivers.length} of {drivers.length} drivers
            </div>
          </div>
        </div>
      </div>

      {/* Drivers list */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-4 sm:px-6 border-b border-gray-100">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            {hasActiveFilters ? 'Filtered Drivers' : 'All Drivers'} ({filteredDrivers.length})
          </h3>
        </div>

        {filteredDrivers.length > 0 ? (
          <>
            {/* Mobile: Card view */}
            <div className="sm:hidden divide-y divide-gray-100">
              {filteredDrivers.map((driver: Driver) => (
                <div
                  key={driver.id}
                  className="p-4 hover:bg-gray-50 transition-colors"
                >
                  {/* Driver header */}
                  <div className="flex items-start gap-3 mb-3">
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
                      <div className="flex-shrink-0 h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-sm">
                        <span className="text-sm font-semibold text-white">
                          {driver.first_name[0]}
                          {driver.last_name[0]}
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
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            driver.verified
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {driver.verified ? "✓ Verified" : "⏳ Pending"}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            driver.active
                              ? "bg-purple-100 text-purple-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {driver.active ? "● Active" : "○ Inactive"}
                        </span>
                        {(driver.tlc_driver_license_url || driver.tlc_vehicle_license_url) && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            📄 TLC Uploaded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Driver details */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-500">Vehicle:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        {driver.vehicle_type || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Rates:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        ${driver.hourly_rate}/hr
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Joined:</span>
                      <span className="ml-1 font-medium text-gray-900">
                        {new Date(driver.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                    <Button
                      variant="secondary"
                      className="flex-1 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                    <Button
                      variant="secondary"
                      className="flex-1 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      className="flex-1 text-xs !py-2 !px-3 flex items-center justify-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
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
                      Rates
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredDrivers.map((driver: Driver) => (
                    <tr
                      key={driver.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <span className="text-sm font-semibold text-white">
                              {driver.first_name[0]}
                              {driver.last_name[0]}
                            </span>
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
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              driver.verified
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {driver.verified ? "✓ Verified" : "⏳ Pending"}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              driver.active
                                ? "bg-purple-100 text-purple-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {driver.active ? "● Active" : "○ Inactive"}
                          </span>
                          {(driver.tlc_driver_license_url || driver.tlc_vehicle_license_url) && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                              📄 TLC Uploaded
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(driver.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          <button
                            className="text-purple-600 hover:text-purple-700 transition-colors"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            className="text-green-600 hover:text-green-700 transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-700 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="px-4 py-12 text-center">
            <Search className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              {hasActiveFilters ? 'No drivers match your filters' : 'No drivers found'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {hasActiveFilters ? 'Try adjusting your search or filters' : 'No drivers have been registered yet'}
            </p>
            {hasActiveFilters && (
              <Button
                variant="secondary"
                className="mt-4"
                onClick={clearFilters}
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriversPageContent;
