import { useEffect } from "react";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  status: string;
  description: string;
  buttonText?: string;
  onButtonClick?: () => void;
  secondaryText?: string;
  onSecondaryClick?: () => void;
}

export default function SuccessModal({
  isOpen,
  onClose,
  title,
  subtitle,
  status,
  description,
  buttonText = "Continue",
  onButtonClick,
  secondaryText,
  onSecondaryClick,
}: SuccessModalProps) {
  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 scale-100">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close modal"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="p-8 text-center">
          {/* Success Icon */}
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-green-600"
            >
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {title}
          </h2>

          {/* Subtitle */}
          <p className="text-gray-600 mb-4">
            {subtitle}
          </p>

          {/* Status Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-amber-50 border border-amber-200 rounded-full mb-6">
            <div className="w-2 h-2 bg-amber-500 rounded-full mr-2 animate-pulse"></div>
            <span className="text-amber-800 font-medium text-sm">
              {status}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            {description}
          </p>

          {/* Primary Action */}
          <button
            onClick={onButtonClick || onClose}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-6 rounded-xl transition-colors duration-200"
          >
            {buttonText}
          </button>

          {/* Secondary Action */}
          {secondaryText && (
            <button
              onClick={onSecondaryClick || onClose}
              className="w-full mt-3 text-text-label2 hover:text-primary font-medium py-2"
              type="button"
            >
              {secondaryText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
