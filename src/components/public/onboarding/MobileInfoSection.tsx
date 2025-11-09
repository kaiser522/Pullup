"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { useUserStore } from "@/lib/store";
import CustomPhoneInput from "@/components/ui/global/PhoneInput";
import Button from "@/components/ui/global/Button";

function MobileInfoSection() {
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setPhone: setPhoneInStore, setOtpSent } = useUserStore();
  
  const role = searchParams.get('role');

  const handleSubmit = async () => {
    if (!phone) return;
    
    setIsLoading(true);
    try {
      // Send OTP via Telnyx
      // const response = await fetch('/api/auth/send-otp', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     phoneNumber: phone,
      //     role: role,
      //   }),
      // });

      // const data = await response.json();

      // if (!response.ok) {
      //   throw new Error(data.error || 'Failed to send OTP');
      // }

      // Store phone number in global state
      setPhoneInStore(phone);
      setOtpSent(true);
      
      // Redirect to OTP verification with role and phone
      router.push(`/phone-verification?role=${role}&phone=${encodeURIComponent(phone)}`);
    } catch (error) {
      console.error("Error submitting phone:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Failed to send verification code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="space-component">
      <CustomPhoneInput value={phone} onChange={setPhone} />
      <div className="space-element">
        <p className="text-xs leading-normal mb-3 text-primary-light">
          By clicking &quot;Submit;&quot; you agree to the Pull-Up Terms of
          Service and acknowledge that you have read our Privacy Policy.
        </p>
        <p className="text-xs leading-normal text-primary-light">
          By providing your phone number and clicking &quot;Submit;&quot; you
          consent to receive text messages from Pull-Up, Text messages may be
          auto dialed and data rates may apply. The frequency of text messages
          varies.
        </p>
      </div>
      <Button
        disabled={!phone || isLoading}
        variant="primary"
        onClick={handleSubmit}
        className="flex items-center justify-center space-element w-full !font-normal !my-6"
      >
        <Image
          src="/icons/ic_baseline-lock.svg"
          alt="lock-keyhole"
          width={14}
          height={14}
          className="mr-2"
        />
        {isLoading ? "Sending..." : "Submit"}
      </Button>
    </section>
  );
}

export default MobileInfoSection;
