"use client";

import React, { useState } from "react";
import Button from "@/components/ui/global/Button";
import { ShieldCheck, ExternalLink, Info, Copy, Check } from "lucide-react";
import DriverTrustapInstructionsModal from "./DriverTrustapInstructionsModal";
import RiderTrustapInstructionsModal from "./RiderTrustapInstructionsModal";

interface TrustapEscrowSectionProps {
  trustapLink?: string | null;
  showBadge?: boolean;
  isDriverView?: boolean; // If true, this is the driver's own profile view
  onLinkChange?: (link: string) => void;
  onBadgeToggle?: (show: boolean) => void;
}

const TrustapEscrowSection: React.FC<TrustapEscrowSectionProps> = ({
  trustapLink,
  showBadge = false,
  isDriverView = false,
  onLinkChange,
  onBadgeToggle,
}) => {
  const [showDriverInstructions, setShowDriverInstructions] = useState(false);
  const [showRiderInstructions, setShowRiderInstructions] = useState(false);
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [editLink, setEditLink] = useState(trustapLink || "");
  const [copied, setCopied] = useState(false);

  const handleSaveLink = async () => {
    if (onLinkChange && editLink.trim()) {
      // Validate URL format (basic check)
      const urlPattern = /^https?:\/\/.+/;
      if (!urlPattern.test(editLink.trim())) {
        alert("Please enter a valid URL starting with http:// or https://");
        return;
      }

      onLinkChange(editLink.trim());
      setIsEditingLink(false);
    }
  };

  const handleToggleBadge = () => {
    if (onBadgeToggle) {
      onBadgeToggle(!showBadge);
    }
  };

  const openTrustapSite = () => {
    window.open("https://trustap.com/individual-transactions", "_blank");
  };

  const handleCopyLink = async () => {
    if (trustapLink) {
      try {
        await navigator.clipboard.writeText(trustapLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error("Failed to copy link:", error);
        // Fallback for older browsers
        const textArea = document.createElement("textarea");
        textArea.value = trustapLink;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleOpenDriverTrustapLink = () => {
    if (trustapLink) {
      window.open(trustapLink, "_blank");
    }
  };

  // Driver view - editable section
  if (isDriverView) {
    return (
      <>
        <div className="mb-6">
          <div className="card-premium">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-text-primary mb-2 flex gap-2">
                  <ShieldCheck className="w-8 h-8 text-purple-600" />
                  Optional Safety Tool: Trustap (Escrow Protection)
                </h3>
                <p className="text-sm text-text-label mb-4">
                  Offer secure escrow payments to your riders. Funds are held safely until the ride is completed.
                </p>
              </div>
            </div>

            {/* Trustap Link Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-text-primary mb-2">
                Trustap Checkout Link
              </label>
              {!isEditingLink ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={trustapLink || "Not set"}
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-text-primary"
                    placeholder="https://trustap.com/i/your-link"
                  />
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditLink(trustapLink || "");
                      setIsEditingLink(true);
                    }}
                    className="!px-4 !py-2"
                  >
                    {trustapLink ? "Edit" : "Add Link"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editLink}
                    onChange={(e) => setEditLink(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="https://trustap.com/i/your-link"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      onClick={handleSaveLink}
                      className="!px-4 !py-2"
                    >
                      Save
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setIsEditingLink(false);
                        setEditLink(trustapLink || "");
                      }}
                      className="!px-4 !py-2"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
              <p className="text-xs text-text-label mt-2">
                Paste your permanent Trustap checkout link. Riders can pay as guests. We never handle funds.
              </p>
            </div>

            {/* Show Badge Toggle */}
            <div className="flex items-center justify-between mb-4 p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-text-primary">
                  Show escrow badge on my profile
                </span>
              </div>
              <button
                onClick={handleToggleBadge}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  showBadge ? "bg-purple-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    showBadge ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                variant="primary"
                onClick={openTrustapSite}
                className="w-full !bg-purple-600 hover:!bg-purple-700 !text-white flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Start a Safe Transaction →
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowDriverInstructions(true)}
                className="w-full !bg-white !text-purple-600 border border-purple-600 hover:!bg-purple-50 flex items-center justify-center"
              >
                <Info className="w-4 h-4 mr-2" />
                How to Use Trustap
              </Button>
            </div>

            {/* Disclaimer */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs text-text-label">
                <strong>Disclaimer:</strong> {`Pull-Up does not process payments or hold funds. All transactions completed through Trustap are between you and your rider under Trustap's terms and conditions.`}
              </p>
            </div>
          </div>
        </div>

        <DriverTrustapInstructionsModal
          isOpen={showDriverInstructions}
          onClose={() => setShowDriverInstructions(false)}
        />
      </>
    );
  }

  // Rider view - read-only section
  // Only show if driver has set up Trustap (has link and enabled badge)
  if (!trustapLink || !showBadge) {
    // Debug: Log why section is not showing
    if (process.env.NODE_ENV === 'development') {
      console.log('TrustapEscrowSection hidden:', {
        hasLink: !!trustapLink,
        showBadge,
        trustapLink: trustapLink || 'not set',
      });
    }
    return null; // Don't show if driver hasn't set up Trustap
  }

  return (
    <>
      <div className="mb-6">
        <div className="card-premium">
          {/* Optional Safety Payment Header */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-text-primary mb-2">
              💬 Optional Safety Payment (Escrow)
            </h3>
            <p className="text-sm text-text-label mb-3">
              Want to use a verified, secure payment system?
            </p>
            <p className="text-sm text-text-label mb-4">
              Drivers can create a personal Trustap account and share their transaction link with riders.
            </p>
          </div>

          {/* Driver's Trustap Link Section */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-text-primary mb-2">
              Driver&apos;s Trustap Payment Link:
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-text-primary break-all truncate whitespace-nowrap">
                {trustapLink || "Not available"}
              </div>
              <button
                onClick={handleCopyLink}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors flex items-center justify-center gap-2 min-w-[80px]"
                title="Copy link"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-text-primary" />
                    <span className="text-sm text-text-primary">Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-text-label mt-2">
              Copy this link to open on another device or share with others
            </p>
          </div>

          {/* Want to pay safely section */}
          <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="flex items-start gap-3 mb-4">
              <ShieldCheck className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h4 className="text-base font-bold text-text-primary mb-2">
                  Want to pay safely?
                </h4>
                <p className="text-sm text-text-label mb-4">
                  {`This driver accepts Trustap. You can use Trustap's secure escrow system to pay only once your trip is complete.`}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                variant="primary"
                onClick={handleOpenDriverTrustapLink}
                className="w-full !bg-purple-600 hover:!bg-purple-700 !text-white flex items-center justify-center gap-2 !py-3"
              >
                <ExternalLink className="w-4 h-4" />
                Go to Trustap →
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowRiderInstructions(true)}
                className="w-full !bg-white !text-purple-600 border border-purple-600 hover:!bg-purple-50 flex items-center justify-center !py-3"
              >
                <Info className="w-4 h-4 mr-2" />
                How to Pay Safely
              </Button>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs text-text-label">
              <strong>Disclaimer:</strong> Pull-Up is not a payment processor and is not affiliated with Trustap. Transactions completed through Trustap are governed solely by Trustap&apos;s Terms of Service.
            </p>
          </div>
        </div>
      </div>

      <RiderTrustapInstructionsModal
        isOpen={showRiderInstructions}
        onClose={() => setShowRiderInstructions(false)}
      />
    </>
  );
};

export default TrustapEscrowSection;

