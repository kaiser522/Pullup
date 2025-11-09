"use client";
import React from "react";
import { X, UserCheck, UserX, ExternalLink, Clock, DollarSign, MapPin } from "lucide-react";
import Button from "@/components/ui/global/Button";
import Image from "next/image";

interface Driver {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  vehicle_type: string;
  profile_picture_url: string;
  created_at: string;
  vehicle_photo_urls?: string[] | null;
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

interface DriverDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  driver: Driver | null;
  onApprove: (driverId: string) => void;
  onReject: (driverId: string) => void;
  isLoading?: boolean;
}

export default function DriverDetailDrawer({
  isOpen,
  onClose,
  driver,
  onApprove,
  onReject,
  isLoading = false,
}: DriverDetailDrawerProps) {
  if (!isOpen || !driver) return null;

  const handleApprove = () => {
    onApprove(driver.id);
  };

  const handleReject = () => {
    onReject(driver.id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={`absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-all duration-300 ease-out ${
        isOpen ? 'translate-x-0 scale-100' : 'translate-x-full scale-95'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className={`flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50 transition-all duration-300 ${
            isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`} style={{ transitionDelay: isOpen ? '100ms' : '0ms' }}>
            <div className="flex items-center gap-3">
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
                  <span className="text-lg font-semibold text-white">
                    {driver.first_name[0]}{driver.last_name[0]}
                  </span>
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {driver.first_name} {driver.last_name}
                </h2>
                <p className="text-sm text-gray-500">
                  Applied {new Date(driver.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-all duration-200 hover:scale-110 hover:bg-gray-100 rounded-full"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className={`flex-1 overflow-y-auto p-6 space-y-6 transition-all duration-300 ${
            isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`} style={{ transitionDelay: isOpen ? '200ms' : '0ms' }}>
            {/* Contact Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-sm text-gray-900">{driver.email || "Not provided"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Phone</label>
                  <p className="text-sm text-gray-900">{driver.phone}</p>
                </div>
              </div>
            </div>

            {/* Vehicle Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Vehicle Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Vehicle Type</label>
                  <p className="text-sm text-gray-900 capitalize">{driver.vehicle_type || "Not specified"}</p>
                </div>
                {driver.vehicle_photo_urls && driver.vehicle_photo_urls.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Vehicle Photos</label>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {driver.vehicle_photo_urls.map((photoUrl: string, index: number) => (
                        <div key={index} className="relative">
                          <Image
                            src={photoUrl}
                            alt={`Vehicle ${index + 1}`}
                            width={200}
                            height={120}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                          <a
                            href={photoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-xs font-medium mt-1"
                          >
                            View Full Size
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Pricing
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Hourly Rate</label>
                  <p className="text-lg font-semibold text-gray-900">${driver.hourly_rate}/hr</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Daily Rate</label>
                  <p className="text-lg font-semibold text-gray-900">${driver.daily_rate}/day</p>
                </div>
                {driver.min_hours && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Minimum Hours</label>
                    <p className="text-lg font-semibold text-gray-900">{driver.min_hours}h</p>
                  </div>
                )}
              </div>
            </div>

            {/* Schedule & Availability */}
            {(driver.flexible_hours_from || driver.flexible_hours_to || driver.available_days?.length > 0) && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Schedule & Availability
                </h3>
                <div className="space-y-3">
                  {driver.flexible_hours_from && driver.flexible_hours_to && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Flexible Hours</label>
                      <p className="text-sm text-gray-900">{driver.flexible_hours_from} - {driver.flexible_hours_to}</p>
                    </div>
                  )}
                  {driver.available_days && driver.available_days.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Available Days</label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {driver.available_days.map((day, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TLC License Verification */}
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <h3 className="text-lg font-semibold text-amber-900 mb-3">
                TLC License Verification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* TLC Driver License */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-900">Driver License</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      driver.tlc_driver_license_url 
                        ? "bg-green-100 text-green-700" 
                        : "bg-red-100 text-red-700"
                    }`}>
                      {driver.tlc_driver_license_url ? "✓ Uploaded" : "✗ Missing"}
                    </span>
                  </div>
                  {driver.tlc_driver_license_url ? (
                    <div className="space-y-2">
                      <Image
                        src={driver.tlc_driver_license_url}
                        alt="TLC Driver License"
                        width={200}
                        height={120}
                        className="w-full h-24 object-cover rounded-lg border border-amber-300"
                      />
                      <a
                        href={driver.tlc_driver_license_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-xs font-medium"
                      >
                        View Full Size
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ) : (
                    <div className="text-xs text-amber-700 bg-amber-100 p-2 rounded border border-amber-200">
                      No TLC Driver License uploaded
                    </div>
                  )}
                </div>

                {/* TLC Vehicle License */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-900">Vehicle License</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      driver.tlc_vehicle_license_url 
                        ? "bg-green-100 text-green-700" 
                        : "bg-red-100 text-red-700"
                    }`}>
                      {driver.tlc_vehicle_license_url ? "✓ Uploaded" : "✗ Missing"}
                    </span>
                  </div>
                  {driver.tlc_vehicle_license_url ? (
                    <div className="space-y-2">
                      <Image
                        src={driver.tlc_vehicle_license_url}
                        alt="TLC Vehicle License"
                        width={200}
                        height={120}
                        className="w-full h-24 object-cover rounded-lg border border-amber-300"
                      />
                      <a
                        href={driver.tlc_vehicle_license_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-xs font-medium"
                      >
                        View Full Size
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ) : (
                    <div className="text-xs text-amber-700 bg-amber-100 p-2 rounded border border-amber-200">
                      No TLC Vehicle License uploaded
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Promotional Text */}
            {driver.promotional_text && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Promotional Text</h3>
                <p className="text-sm text-blue-800 leading-relaxed">{driver.promotional_text}</p>
              </div>
            )}

            {/* Route Specials */}
            {driver.flat_route_specials && driver.flat_route_specials.length > 0 && (
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <h3 className="text-lg font-semibold text-purple-900 mb-3">Flat Route Specials</h3>
                <div className="space-y-2">
                  {driver.flat_route_specials.map((route, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-white rounded border border-purple-200">
                      <span className="font-medium text-purple-900">{route.from} → {route.to}</span>
                      <span className="font-semibold text-purple-700">${route.cost}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className={`border-t border-gray-200 p-6 bg-gray-50 transition-all duration-300 ${
            isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`} style={{ transitionDelay: isOpen ? '300ms' : '0ms' }}>
            <div className="flex gap-3">
              <Button
                variant="primary"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-3 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-105 active:scale-95"
                onClick={handleApprove}
                disabled={isLoading}
              >
                <UserCheck className="h-4 w-4" />
                {isLoading ? "Approving..." : "Approve"}
              </Button>
              <Button
                variant="primary"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-105 active:scale-95"
                onClick={handleReject}
                disabled={isLoading}
              >
                <UserX className="h-4 w-4" />
                {isLoading ? "Rejecting..." : "Reject"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
