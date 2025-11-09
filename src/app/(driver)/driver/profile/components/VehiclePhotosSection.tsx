"use client";
import React, { useRef } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";

interface VehiclePhotosSectionProps {
  vehiclePhotos: string[]; // Array of photo URLs
  onImageUpload: (file: File | null, uploadedUrl?: string) => void;
}

const VehiclePhotosSection: React.FC<VehiclePhotosSectionProps> = ({
  vehiclePhotos = [],
  onImageUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_PHOTOS = 7;

  const handlePlusClick = () => {
    if (vehiclePhotos.length < MAX_PHOTOS) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const hasAvailableSlot = vehiclePhotos.length < MAX_PHOTOS;

  return (
    <div className="mb-6">
      <label className="text-xs text-text-label font-medium block mb-2">
        Vehicle Photo:
      </label>
      <div className="grid grid-cols-3 gap-2">
        {/* Render uploaded photos */}
        {vehiclePhotos.map((photoUrl, index) => (
          <div
            key={`vehicle-photo-${photoUrl}-${index}`}
            className="relative aspect-square w-full rounded-lg overflow-hidden"
          >
            <Image
              src={photoUrl}
              alt={`Vehicle ${index + 1}`}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-full object-cover"
            />
          </div>
        ))}

        {/* Plus button - appears after last uploaded photo */}
        {hasAvailableSlot && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={handlePlusClick}
              className="aspect-square w-full rounded-lg border-2 border-[#E5E5E5] bg-[#F2F2F2] hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-8 h-8 text-[#E5E5E5]" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default VehiclePhotosSection;
