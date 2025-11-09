"use client";
import TextInput from "@/components/ui/form/TextInput";
import Button from "@/components/ui/global/Button";
import Image from "next/image";
import React, { useState } from "react";

const WaitListCard = () => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (emailError && validateEmail(value)) {
      setEmailError("");
    }
  };

  const handleEmailBlur = () => {
    if (email && !validateEmail(email)) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhone(value);
    if (phoneError && value.replace(/\D/g, "").length === 10) {
      setPhoneError("");
    }
  };

  const handleSubmit = () => {
    let hasError = false;

    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    }

    if (!phone) {
      setPhoneError("Phone number is required");
      hasError = true;
    } else if (phone.replace(/\D/g, "").length !== 10) {
      setPhoneError("Please enter a valid 10-digit phone number");
      hasError = true;
    }

    if (!hasError) {
      // Handle form submission
      console.log("Form submitted:", { email, phone });
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="card-premium !pl-6 space-y-4">
      {/* Always visible title */}
      <div className="space-y-1">
        <h2 className="subtitle !font-[600]">
          Join the Pull-Up App Waitlist for a Chance to Win $500!{" "}
        </h2>
        <p
          className={`overflow-hidden text-xs transition-all duration-300 ease-in-out ${
            isExpanded ? "max-h-0 opacity-0" : "max-h-96 opacity-100"
          }`}
        >
          {`Be part of the first app that lets you see the scene before you go — in real time.
From airports and gyms to restaurants, shopping, nightlife, events, and more, Pull-Up shows you what’s happening right now.
Plus, unlock exclusive earning opportunities when you join early.`}
        </p>
      </div>

      {/* Collapsible content section */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-0 opacity-0" : "max-h-96 opacity-100"
        }`}
      >
        <div className="space-y-4">
          {/* Form section */}
          <div className="space-y-2 flex flex-col">
            <div className="flex gap-1.5">
              <TextInput
                id="email"
                placeholder="Email"
                value={email}
                onChange={handleEmailChange}
                onBlur={handleEmailBlur}
                error={emailError}
                touched={!!emailError}
                className="!max-h-9 !text-xs"
              />
              <TextInput
                id="phone"
                placeholder="Phone"
                value={phone}
                type="number"
                onChange={handlePhoneChange}
                error={phoneError}
                touched={!!phoneError}
                className="!max-h-9 !text-xs"
              />

              {/* <CustomPhoneInput
                value={phone}
                onChange={handlePhoneChange}
                // error={phoneError}
                className="!max-h-9 !text-xs !pl-15"
              /> */}
              <Button
                variant="tertiary"
                className="w-full !py-2 !max-h-12 !max-w-[94px] !self-end"
                onClick={handleSubmit}
              >
                Join
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Always visible toggle button */}
      <div className="flex justify-between">
        <span className="text-[10px] text-primary">
          By signing up, you agree to receive SMS updates.
        </span>
        <button
          onClick={toggleExpanded}
          className="transition-transform duration-300 ease-in-out hover:scale-110 focus:outline-none"
          aria-label={isExpanded ? "Show form" : "Hide form"}
        >
          <Image
            src="/icons/slip-up.svg"
            alt="info"
            width={0}
            height={0}
            sizes="100vw"
            className={`w-3 h-3 object-cover transition-transform duration-300 ease-in-out ${
              isExpanded ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>
      </div>
    </div>
  );
};

export default WaitListCard;
