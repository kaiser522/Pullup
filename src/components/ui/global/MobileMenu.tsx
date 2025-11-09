"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Button from "./Button";
import Image from "next/image";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginClick: () => void;
}

const MobileMenu = ({ isOpen, onClose, onLoginClick }: MobileMenuProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 300); // Match animation duration
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-opacity-50 h-full"
      onClick={handleClose}
    >
      <div
        className={`fixed top-0 left-0 right-0 bg-white shadow-xl h-full transition-all duration-300 ease-out ${
          isAnimating
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white flex items-center justify-between p-6 border-b border-gray-200">
          <Link
            href={"/"}
            className="w-[158px] h-[48px] flex-shrink-0 hover:opacity-80 transition-opacity duration-200"
          >
            <Image
              src={"/logo.svg"}
              alt="logo"
              height={0}
              width={0}
              sizes="100vw"
              className="w-full h-full object-cover mix-blend-multiply"
            />
          </Link>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="!px-3 !py-1 text-md max-h-12 text-text-primary !bg-transparent !border-text-primary"
              onClick={() => {
                onClose();
                onLoginClick();
              }}
            >
              Log in
            </Button>
            <button
              onClick={handleClose}
              className="w-5 h-5 flex items-center justify-center text-text-primary hover:bg-gray-100 rounded-full"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Menu Content */}
        <div className="p-6 space-y-8">
          {/* Driver Section */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              DRIVER
            </h3>
            <div className="space-y-3 mb-6">
              <Link
                href="/earning-boosting"
                className="block text-gray-700 hover:text-primary transition-colors"
                onClick={handleClose}
              >
                Earnings & Boosts
              </Link>
              <Link
                href="/cities"
                className="block text-gray-700 hover:text-primary transition-colors"
                onClick={handleClose}
              >
                Cities
              </Link>
              <Link
                href="/help"
                className="block text-gray-700 hover:text-primary transition-colors"
                onClick={handleClose}
              >
                Help
              </Link>
            </div>
            <div className="space-y-3">
              <Button
                variant="primary"
                className="w-full h-12 !py-2"
                onClick={() => {
                  handleClose();
                  window.location.href = "/phone-input?role=driver";
                }}
              >
                Register to join the marketplace
              </Button>
              <Button
                variant="outline"
                className="w-full h-12 !py-2 !border-black !text-text-primary"
                onClick={() => {
                  handleClose();
                  onLoginClick();
                }}
              >
                Log in
              </Button>
            </div>
          </div>

          {/* Rider Section */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
              RIDER
            </h3>
            <div className="space-y-3 mb-6">
              <Link
                href="/cities"
                className="block text-gray-700 hover:text-primary transition-colors"
                onClick={handleClose}
              >
                Cities
              </Link>
              <Link
                href="/help"
                className="block text-gray-700 hover:text-primary transition-colors"
                onClick={handleClose}
              >
                Help
              </Link>
            </div>
            <div className="space-y-3">
              <Button
                variant="primary"
                className="w-full h-12 !py-2"
                onClick={() => {
                  handleClose();
                  window.location.href = "/phone-input?role=rider";
                }}
              >
                Register to join the marketplace
              </Button>
              <Button
                variant="outline"
                className="w-full h-12 !py-2 !border-black !text-text-primary"
                onClick={() => {
                  handleClose();
                  onLoginClick();
                }}
              >
                Log in
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
