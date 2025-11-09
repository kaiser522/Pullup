"use client";

import React from "react";
import Modal from "@/components/ui/global/Modal";
import Button from "@/components/ui/global/Button";
import { ShieldCheck, ExternalLink } from "lucide-react";

interface RiderTrustapInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RiderTrustapInstructionsModal: React.FC<RiderTrustapInstructionsModalProps> = ({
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
      title="How to Pay a Driver Safely Using Trustap"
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
                  Trustap holds your payment securely until your ride is completed, protecting both you and your driver.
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
                    <strong>Ask your driver for their Trustap username, email, or transaction link.</strong>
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
                    <strong>Visit trustap.com/individual-transactions.</strong>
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
                    <strong>{`Select "Pay Safely" and follow Trustap's in-person transaction setup.`}</strong>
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
                    <strong>Deposit your payment</strong> — it will be held securely by Trustap.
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
                    <strong>Once your ride is complete, release the funds.</strong>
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
                    <strong>Both you and the driver get receipts instantly.</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-700">
              <strong>Disclaimer:</strong> {`Pull-Up is not a payment processor and is not affiliated with Trustap. Transactions completed through Trustap are governed solely by Trustap's Terms of Service.`}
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

export default RiderTrustapInstructionsModal;

