import Image from "next/image";
import { useState, useEffect } from "react";
import { IoIosArrowDown } from "react-icons/io";

const COUNTRY_CODE = "+1";
const NATIONAL_NUMBER_LENGTH = 10;

const extractNationalDigits = (input: string) => {
  const digitsOnly = input.replace(/\D/g, "");

  if (!digitsOnly) {
    return "";
  }

  if (input.trim().startsWith(COUNTRY_CODE)) {
    const nationalNumber = digitsOnly.slice(COUNTRY_CODE.length - 1);
    return nationalNumber.slice(-NATIONAL_NUMBER_LENGTH);
  }

  if (digitsOnly.length > NATIONAL_NUMBER_LENGTH) {
    return digitsOnly.slice(-NATIONAL_NUMBER_LENGTH);
  }

  return digitsOnly;
};

const formatNationalNumber = (digits: string) => {
  if (!digits) return "";
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(
    6,
    NATIONAL_NUMBER_LENGTH
  )}`;
};

const toE164 = (digits: string) => {
  if (!digits) return "";
  return `${COUNTRY_CODE}${digits}`;
};

interface CustomPhoneInputProps {
  value: string;
  onChange: (phone: string) => void;
  error?: string;
  required?: boolean;
  label?: string;
  className?: string;
  placeholder?: string;
}

function CustomPhoneInput({
  value,
  onChange,
  error,
  required = false,
  label,
  className,
  placeholder = "(555) 123-4567",
}: CustomPhoneInputProps) {
  const [isValid, setIsValid] = useState(true);
  const [touched, setTouched] = useState(false);

  const nationalDigits = extractNationalDigits(value);
  const formattedValue = formatNationalNumber(nationalDigits);

  // Validate phone number
  const validatePhoneNumber = (phone: string) => {
    const digits = extractNationalDigits(phone);
    return digits.length === NATIONAL_NUMBER_LENGTH;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = extractNationalDigits(e.target.value);
    const e164Value = toE164(digits);
    onChange(e164Value);
  };

  const handleBlur = () => {
    setTouched(true);
    const valid = validatePhoneNumber(value);
    setIsValid(valid);
  };

  const handleFocus = () => {
    if (touched) {
      const valid = validatePhoneNumber(value);
      setIsValid(valid);
    }
  };

  // Update validation when value changes
  useEffect(() => {
    if (touched) {
      const valid = validatePhoneNumber(value);
      setIsValid(valid);
    }
  }, [value, touched]);

  const showError = touched && !isValid;
  const hasError = showError || error;

  return (
    <div className="w-full">
      {label && (
        <label className="text-xs text-text-primary inline-block mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <div className="absolute left-[15px] top-1/2 transform -translate-y-1/2 flex items-center space-x-[5px]">
          <Image
            src="/icons/flag.svg"
            alt="US Flag"
            width={0}
            height={0}
            sizes="100vw"
            className="w-4 h-3 object-cover"
          />
          <IoIosArrowDown className="text-primary w-4 h-4" />
          <span className={`text-[15px] font-medium text-text-primary`}>
            +1
          </span>
        </div>
        <input
          type="tel"
          value={formattedValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          className={`${className} w-full h-12 pl-20 pr-4 py-3 border rounded-lg text-base font-normal bg-background placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
            hasError
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-gray-200 focus:border-primary focus:ring-primary/20"
          }`}
          placeholder={""}
          maxLength={14} // (XXX) XXX-XXXX = 14 characters
        />
        {isValid && value && !hasError && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <svg
              className="w-5 h-5 text-green-500"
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
      {hasError && (
        <p className="text-red-500 text-xs mt-1">
          {error || "Please enter a valid 10-digit phone number"}
        </p>
      )}
    </div>
  );
}

export default CustomPhoneInput;
