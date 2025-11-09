"use client";
import React from "react";
import Image from "next/image";
import Modal from "./Modal";
import Button from "./Button";

interface DownloadFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadPNG: () => void;
  onDownloadPDF: () => void;
  isDownloading?: boolean;
  qrCodeImage?: string;
}

const DownloadFormatModal: React.FC<DownloadFormatModalProps> = ({
  isOpen,
  onClose,
  onDownloadPNG,
  onDownloadPDF,
  isDownloading = false,
  qrCodeImage,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Download Format"
      subtitle="Select the format you'd like to download your QR code in:"
      size="md"
    >
      <div className="space-y-12">
        {/* QR Code Image */}
        {qrCodeImage && (
          <div className="flex justify-center">
            <Image
              src={qrCodeImage}
              alt="QR Code"
              width={192}
              height={192}
              className="object-contain border border-gray-200 rounded-lg"
            />
          </div>
        )}
        
        {/* Download Buttons - Side by Side */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="primary"
            onClick={onDownloadPNG}
            disabled={isDownloading}
            className="w-full !text-xs"
          >
            📄Download as PNG
          </Button>
          <Button
            variant="secondary"
            onClick={onDownloadPDF}
            disabled={isDownloading}
            className="w-full !text-xs"
          >
            📄Download as PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DownloadFormatModal;

