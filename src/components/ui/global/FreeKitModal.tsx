"use client";
import React from "react";
import Modal from "./Modal";
import Button from "./Button";

interface FreeKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequest: () => void;
  isRequesting?: boolean;
}

const FreeKitModal: React.FC<FreeKitModalProps> = ({
  isOpen,
  onClose,
  onRequest,
  isRequesting = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="📦 Order Your Free Kit"
      subtitle="Get your personal Pull-Up QR code delivered to your door - completely free!"
      size="md"
    >
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">{`What's included in your free kit:`}</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Professional QR code sticker</li>
            <li>• Easy-to-follow setup instructions</li>
            <li>• Tips for maximum visibility</li>
            <li>• Free shipping (no hidden costs!)</li>
          </ul>
        </div>
        
        <div className="text-sm text-gray-600">
          <p className="mb-2">
            <strong>Why order a free kit?</strong>
          </p>
          <p>
            Our professionally printed QR codes are weather-resistant and designed for maximum visibility. 
            Perfect for hanging in your vehicle where riders can easily scan them.
          </p>
        </div>

        <div className="flex space-x-3">
          <Button
            variant="primary"
            onClick={onRequest}
            disabled={isRequesting}
            className="flex-1"
          >
            {isRequesting ? "Requesting..." : "📦 Order Free Kit"}
          </Button>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isRequesting}
            className="flex-1"
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FreeKitModal;
