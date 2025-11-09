"use client";
import { useState, useRef, useEffect } from "react";
import { XCircle } from "lucide-react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

interface ImageUploaderProps {
  id: string;
  label: string;
  error?: string;
  touched?: boolean;
  onChange?: (file: File | null, uploadedUrl?: string) => void;
  value?: File | null;
  isOptional?: boolean;
}

export default function ImageUploader({
  id,
  label,
  error,
  touched,
  onChange,
  value,
  isOptional = false,
}: ImageUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle value prop changes
  useEffect(() => {
    if (value) {
      const url = URL.createObjectURL(value);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
      setUploadedUrl(null);
    }
  }, [value]);

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] || null;

    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Upload file to Supabase Storage
      setIsUploading(true);
      try {
        // Generate unique filename
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .substring(7)}.${fileExt}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from("pullup-assets")
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          console.error("Upload failed:", uploadError);
          onChange?.(file);
          return;
        }

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("pullup-assets").getPublicUrl(fileName);

        setUploadedUrl(publicUrl);
        onChange?.(file, publicUrl);
      } catch (error) {
        console.error("Upload error:", error);
        onChange?.(file);
      } finally {
        setIsUploading(false);
      }
    } else {
      setPreviewUrl(null);
      setUploadedUrl(null);
      onChange?.(null);
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering image click

    // If there's an uploaded URL, delete from Supabase Storage
    if (uploadedUrl) {
      try {
        // Extract filename from URL
        const urlParts = uploadedUrl.split("/");
        const fileName = urlParts[urlParts.length - 1];

        await supabase.storage.from("pullup-assets").remove([fileName]);
      } catch (error) {
        console.error("Error deleting file:", error);
      }
    }

    // setSelectedFile(null);
    setPreviewUrl(null);
    setUploadedUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onChange?.(null);
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleChooseImage = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="text-[10px] text-text-label font-medium mb-1.5 block"
      >
        {label}
      </label>

      {/* Choose Image Button */}
      <button
        type="button"
        onClick={handleChooseImage}
        disabled={isUploading}
        className="w-full h-6 bg-background2 border border-borderColor text-text-label2 text-[8px] font-normal hover:bg-gray-200 transition-colors duration-200 cursor-pointer mb-2 rounded-[3px] flex justify-center items-center px-3.5 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{isUploading ? "Uploading..." : "Choose image"}</span>
        {isOptional && <span className="ml-1">{`(Optional)`}</span>}
      </button>

      {/* Preview Image with Click Handler */}
      {previewUrl && (
        <div className="mt-3 relative inline-block">
          <div
            onClick={handleImageClick}
            className="relative cursor-pointer group"
          >
            <Image
              src={previewUrl}
              alt="Preview"
              width={80}
              height={80}
              className="w-20 h-20 object-cover rounded-lg border border-gray-200 hover:opacity-80 transition-opacity duration-200"
            />
            {/* Floating Remove Icon */}
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200 shadow-md"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        id={id}
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {error && touched && (
        <div className="text-red-500 text-xs mt-2 font-medium">{error}</div>
      )}
    </div>
  );
}
