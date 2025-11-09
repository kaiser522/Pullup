"use client";

import React from "react";
import Modal from "@/components/ui/global/Modal";
import Button from "@/components/ui/global/Button";
import { ShieldCheck, ExternalLink } from "lucide-react";

interface DriverTrustapInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DriverTrustapInstructionsModal: React.FC<DriverTrustapInstructionsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const openTrustapSite = () => {
    window.open("https://trustap.com/individual-transactions", "_blank");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="How to Use Trustap for Safer Payments"
      size="lg"
    >
      <div className="flex flex-col max-h-[calc(80vh-120px)]">
        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-2 -mr-2 space-y-6 flex-1 min-h-0 max-h-[60vh]">
          {/* Introduction */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-purple-900 mb-2">
                  Secure Escrow Payments
                </h4>
                <p className="text-sm text-purple-800">
                  Trustap holds funds securely until your ride is completed, giving both you and your riders peace of mind.
                </p>
              </div>
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-4">
            <h4 className="font-semibold text-text-primary">Step-by-Step Guide:</h4>
            
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">1</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>{`Tap "Start a Safe Transaction"`}</strong> — {`this opens Trustap's secure page.`}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">2</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>Create a personal Trustap account</strong> (takes less than 2 minutes).
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">3</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>{`Choose "Send Money" or "Request Payment"`}</strong> {`(depending on who's initiating).`}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">4</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>{`Enter your rider's email or phone number.`}</strong>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">5</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>{`Choose "In-Person Exchange" or "Service"`}</strong> depending on the type of ride.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">6</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>Once payment is held in escrow,</strong> {`you'll both receive updates from Trustap.`}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">7</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">
                    <strong>After the trip is completed, mark it as delivered</strong> — Trustap releases the funds.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tip */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <span className="text-blue-600 text-lg">💡</span>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">Pro Tip</p>
                <p className="text-sm text-blue-800">
                  You can show riders your active Trustap deal confirmation before starting the ride — it builds trust.
                </p>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-700">
              <strong>Driver Disclaimer:</strong> {`Pull-Up does not process payments or hold funds. All transactions completed through Trustap are between you and your rider under Trustap's terms and conditions.`}
            </p>
          </div>
        </div>

        {/* Fixed Action Buttons */}
        <div className="flex gap-3 pt-4 mt-4 border-t border-gray-200 flex-shrink-0">
          <Button
            variant="primary"
            onClick={openTrustapSite}
            className="flex-1 !bg-purple-600 hover:!bg-purple-700 !text-white flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Go to Trustap
          </Button>
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Got it
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DriverTrustapInstructionsModal;

