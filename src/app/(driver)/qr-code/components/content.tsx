"use client";
import Button from "@/components/ui/global/Button";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { QRCodeService } from "@/lib/qr-code-utils";
import { useUserStore } from "@/lib/store";
import DownloadFormatModal from "@/components/ui/global/DownloadFormatModal";
import FreeKitModal from "@/components/ui/global/FreeKitModal";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { IoArrowBack } from "react-icons/io5";

const QrCodePageContent = () => {
  const router = useRouter();
  const { driver, isAuthenticated } = useUserStore();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showFreeKitModal, setShowFreeKitModal] = useState(false);
  const [isRequestingKit, setIsRequestingKit] = useState(false);
  const [kitRequested, setKitRequested] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/driver/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        if (!driver) {
          console.error('No driver data found in store');
          setIsLoading(false);
          return;
        }

        // Generate profile URL and QR code using driver data from store
        const driverName = `${driver.first_name} ${driver.last_name}`;
        const profileUrl = QRCodeService.generateProfileUrl(driver.id, driverName);
        const qrCodeUrl = await QRCodeService.generateQRCodeDataUrl(profileUrl);
        setQrCodeDataUrl(qrCodeUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      } finally {
        setIsLoading(false);
      }
    };

    generateQRCode();
  }, [driver]);

  const handleDownloadPNG = async () => {
    if (!driver) return;
    
    setIsDownloading(true);
    setShowDownloadModal(false);
    
    try {
      const driverName = `${driver.first_name} ${driver.last_name}`;
      const profileUrl = QRCodeService.generateProfileUrl(driver.id, driverName);
      await QRCodeService.downloadQRCodePNG(profileUrl, `qr-code-${driver.id}.png`);
    } catch (error) {
      console.error('Error downloading PNG:', error);
      alert('Failed to download QR code as PNG. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!driver) return;
    
    setIsDownloading(true);
    setShowDownloadModal(false);
    
    try {
      const driverName = `${driver.first_name} ${driver.last_name}`;
      const profileUrl = QRCodeService.generateProfileUrl(driver.id, driverName);
      await QRCodeService.downloadQRCodePDF(profileUrl, driverName, driver.id, `qr-code-${driver.id}.pdf`);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download QR code as PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleRequestFreeKit = async () => {
    if (!driver) return;
    
    setIsRequestingKit(true);
    try {
      const response = await fetch('/api/qr-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          driverId: driver.id,
          driverName: `${driver.first_name} ${driver.last_name}`,
          driverEmail: driver.email,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setKitRequested(true);
        setShowFreeKitModal(false);
        toast.success('Free kit request submitted successfully! We\'ll send your QR code by mail.');
      } else {
        throw new Error(result.error || 'Failed to request free kit');
      }
    } catch (error) {
      console.error('Error requesting free kit:', error);
      toast.error('Failed to request free kit. Please try again.');
    } finally {
      setIsRequestingKit(false);
    }
  };

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container-premium space-y-6 !px-6 py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-primary">Loading your QR code...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="container-premium space-y-6 !px-6 py-6">
        <div className="text-center">
          <h2 className="title2 text-text-primary mb-3">Driver Profile Not Found</h2>
          <p className="text-sm text-text-primary">
            Please complete your driver registration first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-premium space-y-6 !px-6 py-6">
      {/* Back to Landing Page Button */}
      <div className="flex items-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-text-primary hover:text-primary transition-colors duration-200 text-sm font-medium"
        >
          <IoArrowBack className="w-5 h-5" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="!pr-12">
        <h2 className="title2 text-text-primary mb-3">
          For maximum exposure, make sure to hang your QR code where riders can
          see it.
        </h2>
        <p className="text-sm text-text-primary">
          {`The more visibility, the more interest from riders you'll receive.`}
        </p>
      </div>
      <Image
        src={"/images/qr-code-bg.png"}
        alt="qr-code-bg"
        width={0}
        height={0}
        sizes="100vw"
        className="w-full h-full object-cover"
      />
      <div className="card-premium">
        <div className="flex flex-col gap-[26px] justify-center items-center p-[18px]">
          <h2 className="title3 text-text-primary">Download the QR and hang to get more riders</h2>
          
          {/* Generated QR Code */}
          {qrCodeDataUrl && (
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <Image 
                src={qrCodeDataUrl}
                alt="Your QR Code"
                width={0}
                height={0}
                sizes="100vw"
                className="w-[146px] h-[146px]"
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            {/* Download Button */}
            <div className="w-full max-w-[200px]">
              <Button 
                variant="primary"
                onClick={() => setShowDownloadModal(true)}
                disabled={isDownloading}
                className="w-full"
              >
                {isDownloading ? 'Downloading...' : 'Download QR Code'}
              </Button>
            </div>

            {/* Free Kit Request */}
            {!kitRequested && (
              <div className="w-full max-w-[200px]">
                <Button 
                  variant="secondary"
                  onClick={() => setShowFreeKitModal(true)}
                  className="w-full text-sm"
                >
                  📦 Order My Free Kit
                </Button>
                <p className="text-xs text-text-label2 mt-2 text-center">
                  Free on us! Receive your personal Pull-Up QR code by mail.
                </p>
              </div>
            )}
          </div>

          {kitRequested && (
            <div className="w-full max-w-[300px] text-center">
              <p className="text-sm text-green-600 font-medium">
                {`✅ Free kit requested! We'll send your QR code by mail.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Download Format Modal */}
      <DownloadFormatModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        onDownloadPNG={handleDownloadPNG}
        onDownloadPDF={handleDownloadPDF}
        isDownloading={isDownloading}
        qrCodeImage={qrCodeDataUrl}
      />

      {/* Free Kit Modal */}
      <FreeKitModal
        isOpen={showFreeKitModal}
        onClose={() => setShowFreeKitModal(false)}
        onRequest={handleRequestFreeKit}
        isRequesting={isRequestingKit}
      />
    </div>
  );
};

export default QrCodePageContent;
