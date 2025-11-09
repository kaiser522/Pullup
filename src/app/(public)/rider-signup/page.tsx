"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/lib/store";
import TextInput from "@/components/ui/form/TextInput";
import Button from "@/components/ui/global/Button";
import { Formik } from "formik";
import * as Yup from "yup";
import SuccessModal from "@/components/ui/global/SuccessModal";

const RiderSignupSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  lastName: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required("Confirm password is required"),
});

const RiderSignupPage = () => {
  const router = useRouter();
  const { phone, isPhoneVerified } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if phone is not verified
  useEffect(() => {
    if (!phone || !isPhoneVerified) {
      router.replace('/phone-verification?role=rider');
    }
  }, [phone, isPhoneVerified, router]);

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    router.push("/");
  };

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: phone || "",
    password: "",
    confirmPassword: "",
  };

  const handleSubmit = async (values: typeof initialValues, { setFieldError }: { setFieldError: (field: string, message: string) => void }) => {
    setIsLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('firstName', values.firstName);
      formData.append('lastName', values.lastName);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      formData.append('password', values.password);

      const response = await fetch("/api/riders/signup", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Signup failed");
      }

      console.log('Rider signup result:', result);

      // Ensure client-side auth session so RLS works immediately in the browser
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        if (result.session) {
          // Set session from server response if available
          await supabase.auth.setSession({
            access_token: result.session.access_token,
            refresh_token: result.session.refresh_token,
          });
        } else {
          // Fallback: sign in to obtain a session
          await supabase.auth.signInWithPassword({
            email: values.email,
            password: values.password,
          });
        }
      } catch (e) {
        console.error('Client auth setup failed:', e);
      }

      // Show success modal
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error("Rider signup error:", error);
      setFieldError(
        "email",
        error instanceof Error ? error.message : "Signup failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!phone || !isPhoneVerified) {
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">Redirecting to phone verification...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-premium">
      <div className="max-w-md mx-auto">
        <div className="card-premium">
          <section className="mb-6">
            <h1 className="title3 mb-2">Complete Your Rider Profile</h1>
            <p className="text-text-primary text-sm">
              Your phone number has been verified. Complete your profile to get started.
            </p>
          </section>

          <Formik
            initialValues={initialValues}
            validationSchema={RiderSignupSchema}
            onSubmit={handleSubmit}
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
                <div className="grid grid-cols-2 gap-3">
                  <TextInput
                    id="firstName"
                    label="First Name"
                    placeholder="Enter your first name"
                    value={values.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.firstName}
                    touched={touched.firstName}
                  />
                  <TextInput
                    id="lastName"
                    label="Last Name"
                    placeholder="Enter your last name"
                    value={values.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.lastName}
                    touched={touched.lastName}
                  />
                </div>

                <TextInput
                  id="email"
                  label="Email"
                  placeholder="Enter your email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.email}
                  touched={touched.email}
                />

                <TextInput
                  id="phone"
                  label="Phone Number"
                  placeholder="Phone number"
                  value={values.phone}
                  disabled={true}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.phone}
                  touched={touched.phone}
                />

                <TextInput
                  id="password"
                  label="Password"
                  placeholder="Enter your password"
                  type="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.password}
                  touched={touched.password}
                  showPasswordToggle={true}
                  isPasswordVisible={showPassword}
                  onTogglePasswordVisibility={() => setShowPassword(!showPassword)}
                />

                <TextInput
                  id="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  type="password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.confirmPassword}
                  touched={touched.confirmPassword}
                  showPasswordToggle={true}
                  isPasswordVisible={showConfirmPassword}
                  onTogglePasswordVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
                />

                <Button
                  variant="primary"
                  className="w-full mt-6"
                  type="submit"
                  disabled={isSubmitting || isLoading}
                >
                  {isSubmitting || isLoading ? "Creating Account..." : "Complete Signup"}
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  By signing up, you agree to our{" "}
                  <a href="/terms" className="underline">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="underline">
                    Privacy Policy
                  </a>
                  .
                </p>
              </form>
            )}
          </Formik>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.back()}
              className="text-sm text-text-label2 hover:text-primary"
            >
              ← Back to Phone Verification
            </button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        title="Account Created Successfully"
        subtitle="Your rider account has been created"
        status="What would you like to do next?"
        description="You can post a ride request now or go back to the home page and explore."
        buttonText="Post a Ride Request"
        onButtonClick={() => {
          setShowSuccessModal(false);
          router.push("/rider/rider-post");
        }}
        secondaryText="No thanks, take me home"
        onSecondaryClick={handleSuccessModalClose}
      />
    </div>
  );
};

export default RiderSignupPage;
