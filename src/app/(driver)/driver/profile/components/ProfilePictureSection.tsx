"use client";
import React, { useRef } from "react";
import Image from "next/image";
import Button from "@/components/ui/global/Button";
import { Eye, Share2 } from "lucide-react";
import ProfileViewsSection from "./ProfileViewsSection";

interface ProfilePictureSectionProps {
  profilePictureUrl: string;
  qrCodeDataUrl: string;
  isVerified?: boolean;
  onImageUpload: (file: File | null, uploadedUrl?: string) => void;
  onDownloadQR: () => void;
  onShareProfile: () => void;
  onPreviewProfile: () => void;
}

const ProfilePictureSection: React.FC<ProfilePictureSectionProps> = ({
  profilePictureUrl,
  qrCodeDataUrl,
  isVerified,
  onImageUpload,
  onDownloadQR,
  onShareProfile,
  onPreviewProfile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="mb-5">
      <div className="flex gap-6 items-center">
        {/* Profile Picture - Always editable */}
        <div className="flex-shrink-0 flex flex-col items-center gap-2">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <div
              className="relative w-[124px] h-[124px] rounded-full overflow-hidden cursor-pointer group"
              onClick={handleImageClick}
            >
              {profilePictureUrl ? (
                <Image
                  src={profilePictureUrl}
                  alt="Profile"
                  width={0}
                  height={0}
                  sizes="100vw"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400">No Photo</span>
                </div>
              )}
              {/* Change Photo Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-white/10 backdrop-blur-sm py-1.5 flex items-center justify-center group-hover:opacity-100 transition-opacity">
                <span className="text-white text-[7px] font-medium tracking-wide">
                  Change Photo
                </span>
              </div>
              {isVerified && (
                <div className="absolute top-0 right-0 bg-black rounded-full p-1 z-10">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
          <ProfileViewsSection />
        </div>

        {/* QR Code */}
        <div className="flex-1 flex flex-col items-end gap-2">
          {qrCodeDataUrl && (
            <div className="bg-white p-1 rounded-lg w-[92px] h-[92px] border border-[#B4B4B4]">
              <Image
                src={qrCodeDataUrl}
                alt="QR Code"
                width={0}
                height={0}
                sizes="100vw"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex gap-1 flex-col items-end">
            <Button
              variant="primary"
              onClick={onDownloadQR}
              className="!w-auto !px-[14px] !py-[6px] !text-[10px]"
            >
              Download QR
            </Button>
            <Button
              variant="secondary"
              onClick={onShareProfile}
              className="!w-auto !px-[14px] !py-[4px] !text-[10px] flex items-center gap-2 !border !border-black !text-black"
            >
              <Share2 className="w-4 h-4 text-black" />
              Share my profile
            </Button>
            <Button
              variant="secondary"
              onClick={onPreviewProfile}
              className="flex items-center gap-1 !w-auto !px-[14px] !py-[4px] !text-[10px] !border !border-black !text-black"
            >
              <Eye className="w-4 h-4 text-text-primary" />
              Preview
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePictureSection;
