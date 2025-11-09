"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUserStore } from "@/lib/store";
import { toast } from "sonner";
import TextInput from "@/components/ui/form/TextInput";
import Button from "@/components/ui/global/Button";
import { Formik } from "formik";
import * as Yup from "yup";

const OtpVerificationSchema = Yup.object().shape({
  otp: Yup.string()
    .required("OTP is required")
    .length(6, "OTP must be 6 digits")
    .matches(/^\d{6}$/, "OTP must be 6 digits")
});

const PhoneVerificationContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { phone, setPhone, setPhoneVerified } = useUserStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [role, setRole] = useState<string | null>(null);
  const [phoneFromUrl, setPhoneFromUrl] = useState<string | null>(null);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    const phoneParam = searchParams.get('phone');
    
    if (!roleParam || !['driver', 'rider'].includes(roleParam)) {
      router.replace('/');
      return;
    }
    
    setRole(roleParam);
    
    if (phoneParam) {
      setPhoneFromUrl(phoneParam);
      setPhone(phoneParam);
      setCountdown(60); // 60 seconds countdown
    }
  }, [searchParams, router, setPhone]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);


  const handleVerifyOtp = async (otp: string) => {
    setIsLoading(true);
    try {
      // const response = await fetch('/api/auth/verify-otp', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     phoneNumber: phone,
      //     otp: otp,
      //     role: role,
      //   }),
      // });

      // const data = await response.json();

      // if (!response.ok) {
      //   throw new Error(data.error || 'Failed to verify OTP');
      // }

      // Mark phone as verified
      setPhoneVerified(true);
      
      toast.success('Phone number verified successfully!');
      
      // Redirect to signup page based on role (after phone verification)
      if (role === 'driver') {
        router.push('/driver-signup');
      } else if (role === 'rider') {
        router.push('/rider-signup');
      }
      
    } catch (error) {
      console.error("Error verifying OTP:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to verify OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: phone,
          role: role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to resend OTP');
      }

      toast.success('Verification code sent successfully!');
      setCountdown(60);
      
    } catch (error) {
      console.error("Error resending OTP:", error);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to resend OTP. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!role) {
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  const initialValues = {
    otp: "",
  };

  return (
    <div className="container-premium">
      <div className="max-w-md mx-auto py-8">
        <div className="card-premium">
          <section className="mb-6">
            <h1 className="title3 mb-2">
              {role === 'driver' ? 'Driver' : 'Rider'} Sign Up
            </h1>
            <p className="text-text-primary text-sm">
              Enter the verification code sent to {phoneFromUrl || phone}
            </p>
          </section>

          <Formik
            initialValues={initialValues}
            validationSchema={OtpVerificationSchema}
            validateOnMount={false}
            validateOnChange={false}
            validateOnBlur={true}
            onSubmit={async (values, { setFieldError }) => {
              try {
                await handleVerifyOtp(values.otp);
              } catch (error) {
                setFieldError(
                  "otp",
                  error instanceof Error ? error.message : "Verification failed"
                );
              }
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              isSubmitting,
            }) => (
              <form onSubmit={handleSubmit} className="space-y-4">
                <TextInput
                  id="otp"
                  label="Verification Code"
                  placeholder="Enter 6-digit code"
                  value={values.otp}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.otp}
                  touched={touched.otp}
                  maxLength={6}
                />
                
                <Button
                  variant="primary"
                  className="w-full mt-6"
                  type="submit"
                  disabled={isSubmitting || isLoading}
                >
                  {isSubmitting || isLoading ? "Verifying..." : "Verify Code"}
                </Button>
                
                <div className="text-center mt-4">
                  <p className="text-sm text-text-label2">
                    {`Didn't receive the code?`}{" "}
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={countdown > 0}
                      className={`text-primary hover:underline ${
                        countdown > 0 ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                    </button>
                  </p>
                </div>
              </form>
            )}
          </Formik>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/')}
              className="text-sm text-text-label2 hover:text-primary"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PhoneVerificationPage = () => {
  return (
    <Suspense fallback={
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Loading...</p>
          </div>
        </div>
      </div>
    }>
      <PhoneVerificationContent />
    </Suspense>
  );
};

export default PhoneVerificationPage;
