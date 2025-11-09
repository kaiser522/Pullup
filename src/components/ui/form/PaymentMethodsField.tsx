"use client";

import React from "react";
import TextInput from "./TextInput";
import {
  PAYMENT_METHOD_OPTIONS,
  formatPaymentMethodLabel,
  parseCustomMethodsInput,
} from "@/utils/paymentMethods";

interface PaymentMethodsFieldProps {
  selectedMethods: string[];
  onSelectedMethodsChange: (methods: string[]) => void;
  customMethods: string;
  onCustomMethodsChange: (value: string) => void;
  error?: string;
  touched?: boolean;
  className?: string;
}

const MAX_PAYMENT_METHODS = 3;

const PaymentMethodsField: React.FC<PaymentMethodsFieldProps> = ({
  selectedMethods,
  onSelectedMethodsChange,
  customMethods,
  onCustomMethodsChange,
  error,
  touched,
  className,
}) => {
  const [limitMessage, setLimitMessage] = React.useState<string>("");

  const parsedCustomMethods = React.useMemo(
    () => parseCustomMethodsInput(customMethods),
    [customMethods]
  );

  const totalMethodsCount =
    selectedMethods.length + parsedCustomMethods.length;

  const isLimitReached = totalMethodsCount >= MAX_PAYMENT_METHODS;

  const isSelected = React.useCallback(
    (label: string) =>
      selectedMethods.some(
        (method) => method.toLowerCase() === label.toLowerCase()
      ),
    [selectedMethods]
  );

  const toggleMethod = (label: string) => {
    const formatted = formatPaymentMethodLabel(label);
    if (isSelected(formatted)) {
      onSelectedMethodsChange(
        selectedMethods.filter(
          (method) => method.toLowerCase() !== formatted.toLowerCase()
        )
      );
      setLimitMessage("");
    } else {
      if (totalMethodsCount >= MAX_PAYMENT_METHODS) {
        setLimitMessage("You can select up to 3 payment methods.");
        return;
      }
      onSelectedMethodsChange([...selectedMethods, formatted]);
      setLimitMessage("");
    }
  };

  const handleCustomMethodsChange = (value: string) => {
    const parsed = parseCustomMethodsInput(value);
    const availableSlots = Math.max(
      0,
      MAX_PAYMENT_METHODS - selectedMethods.length
    );

    if (parsed.length > availableSlots) {
      const limited = parsed.slice(0, availableSlots);
      onCustomMethodsChange(limited.join(", "));
      setLimitMessage("You can select up to 3 payment methods.");
      return;
    }

    onCustomMethodsChange(value);
    setLimitMessage("");
  };

  return (
    <div className={className}>
      <label className="text-sm text-text-label font-medium block mb-2">
        Payment Methods
      </label>
      <p className="text-xs text-text-label2 mb-3">
        How do you want to get paid? Riders will see this on your profile.
      </p>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {PAYMENT_METHOD_OPTIONS.map((option) => {
          const selected = isSelected(option.label);
          const disableOption = !selected && isLimitReached;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleMethod(option.label)}
              disabled={disableOption}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                selected
                  ? "border-primary bg-primary text-white"
                  : `border-borderColor bg-background2 text-text-primary ${
                      disableOption ? "opacity-50 cursor-not-allowed" : "hover:border-primary"
                    }`
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border ${
                  selected
                    ? "border-white bg-white text-primary"
                    : "border-borderColor bg-white"
                }`}
              >
                {selected && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3 w-3"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3.25-3.25a1 1 0 111.414-1.414L8.75 11.586l6.543-6.543a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      <TextInput
        id="customPaymentMethods"
        label=""
        placeholder="Add another (e.g. Cash)"
        value={customMethods}
        onChange={(event) => handleCustomMethodsChange(event.target.value)}
        touched={touched}
        error={error}
      />
      {(limitMessage || isLimitReached) && (
        <p className="mt-2 text-xs text-red-500 font-medium">
          {limitMessage || "You can select up to 3 payment methods."}
        </p>
      )}
    </div>
  );
};

export default PaymentMethodsField;

