"use client";
import React, { useState, useEffect } from "react";
import TextInput from "@/components/ui/form/TextInput";
import TextArea from "@/components/ui/form/TextArea";
import Dropdown from "@/components/ui/form/Dropdown";
import Button from "@/components/ui/global/Button";
import { Formik, FormikErrors } from "formik";
import { SignupSchema } from "@/components/ui/form/schemas";
import ImageUploader from "@/components/ui/form/ImageUploader";
import PaymentMethodsField from "@/components/ui/form/PaymentMethodsField";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/lib/store";
import RouteSpecials from "@/components/ui/form/RouteSpecials";
import DistanceRates from "@/components/ui/form/DistanceRates";
import SuccessModal from "@/components/ui/global/SuccessModal";
import Stepper from "@/components/ui/global/Stepper";
import { toast } from "sonner";
import { VEHICLE_TYPES, AIRPORTS } from "@/constant/constant";
import { buildSerializedPaymentMethods } from "@/utils/paymentMethods";

interface RouteSpecial {
  id: string;
  from: string;
  to: string;
  cost: string;
}

interface DistanceRate {
  id: string;
  name: string;
  distanceRange: string;
  price: string;
}

const DriverSignupPage = () => {
  const router = useRouter();
  const { phone, isPhoneVerified, setUserData } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // Redirect if phone is not verified
  useEffect(() => {
    // Add a small delay to allow store hydration
    const timer = setTimeout(() => {
      if (!phone || !isPhoneVerified) {
        router.replace("/phone-verification?role=driver");
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [phone, isPhoneVerified, router]);

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    router.push("/qr-code"); // Show QR code once after signup
  };

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: phone || "",
    password: "",
    confirmPassword: "",
    hourlyRate: "",
    minHours: "",
    dailyRate: "",
    flexibleHoursFrom: "",
    flexibleHoursTo: "",
    availableDays: ["no available"] as string[],
    vehicleType: "",
    profilePicture: null as File | null,
    tlcDriverLicense: null as File | null,
    vehiclePicture: null as File | null,
    tlcVehicleLicense: null as File | null,
    flatRouteSpecials: [] as Array<{
      id: string;
      from: string;
      to: string;
      cost: string;
    }>,
    distanceRates: [] as Array<{
      id: string;
      name: string;
      distanceRange: string;
      price: string;
    }>,
    offersAirportRuns: false,
    airportRuns: [] as string[],
    paymentMethods: [] as string[],
    customPaymentMethods: "",
    promotionalText: "",
  };

  const vehicleOptions = VEHICLE_TYPES.map((vehicle) => ({
    value: vehicle.toLowerCase(),
    label: vehicle,
  }));

  const dayOptions = [
    { value: "sunday", label: "S" },
    { value: "monday", label: "M" },
    { value: "tuesday", label: "T" },
    { value: "wednesday", label: "W" },
    { value: "thursday", label: "T" },
    { value: "friday", label: "F" },
    { value: "saturday", label: "S" },
  ];

  // Generate time options for dropdowns (every 30 minutes from 6 AM to 11 PM)
  const timeOptions: { value: string; label: string }[] = [];
  for (let hour = 6; hour <= 23; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time24 = `${hour.toString().padStart(2, "0")}:${minute
        .toString()
        .padStart(2, "0")}`;
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      const period = hour >= 12 ? "PM" : "AM";
      const time12 = `${displayHour}:${minute
        .toString()
        .padStart(2, "0")} ${period}`;

      timeOptions.push({
        value: time24,
        label: time12,
      });
    }
  }

  if (!phone || !isPhoneVerified) {
    return (
      <div className="container-premium">
        <div className="max-w-md mx-auto py-8">
          <div className="text-center">
            <p className="text-text-label2">
              Redirecting to phone verification...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-premium pt-3">
      <div className="flex items-center justify-center">
        <Stepper
          currentStep={step}
          totalSteps={2}
          stepLabels={["Basic Information", "Set Your Pricing & Availability"]}
        />
      </div>
      <Formik
        initialValues={initialValues}
        validationSchema={SignupSchema}
        validateOnMount={false}
        validateOnChange={false}
        validateOnBlur={true}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            const formData = new FormData();

            // Add all form fields to FormData
            Object.entries(values).forEach(([key, value]) => {
              if (
                key === "paymentMethods" ||
                key === "customPaymentMethods" ||
                key === "offersAirportRuns" ||
                key === "airportRuns"
              ) {
                return;
              }

              if (value instanceof File) {
                formData.append(key, value);
              } else if (key === "availableDays" && Array.isArray(value)) {
                formData.append(key, JSON.stringify(value));
              } else if (key === "flatRouteSpecials" && Array.isArray(value)) {
                formData.append(key, JSON.stringify(value));
              } else if (key === "distanceRates" && Array.isArray(value)) {
                formData.append(key, JSON.stringify(value));
              } else if (value !== null && value !== undefined) {
                formData.append(key, value.toString());
              }
            });

            const serializedPaymentMethods = buildSerializedPaymentMethods(
              values.paymentMethods,
              values.customPaymentMethods
            );

            if (!serializedPaymentMethods) {
              throw new Error("Please select at least one payment method");
            }

            formData.append("paymentMethods", serializedPaymentMethods);

            formData.append(
              "offersAirportRuns",
              values.offersAirportRuns ? "true" : "false"
            );

            const normalizedAirportRuns = Array.from(
              new Set(
                (values.offersAirportRuns ? values.airportRuns : []).map((code) =>
                  code.toUpperCase()
                )
              )
            );

            formData.append(
              "airportRuns",
              JSON.stringify(
                values.offersAirportRuns ? normalizedAirportRuns : []
              )
            );

            const response = await fetch("/api/drivers/signup", {
              method: "POST",
              body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Signup failed");
            }

            // Store user data in the store for QR code page (legacy support)
            setUserData({
              firstName: values.firstName,
              lastName: values.lastName,
              email: values.email,
              vehicleType: values.vehicleType,
              hourlyRate: values.hourlyRate,
              dailyRate: values.dailyRate,
              flatRouteSpecials: JSON.stringify(values.flatRouteSpecials),
              distanceRates: JSON.stringify(values.distanceRates),
              promotionalText: values.promotionalText,
              profilePicture: values.profilePicture,
              vehiclePicture: values.vehiclePicture,
            });

            console.log(result, "signup result");

            // Show success toast
            toast.success("Driver profile created successfully!");

            // Auto-login the user after successful signup
            try {
              const { createClient } = await import("@supabase/supabase-js");
              const supabase = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
              );

              // Sign in with the credentials
              const { data: authData, error: authError } =
                await supabase.auth.signInWithPassword({
                  email: values.email,
                  password: values.password,
                });

              if (authError) {
                console.error("Auto-login error:", authError);
                // Still show success modal even if auto-login fails
                setShowSuccessModal(true);
                return;
              }

              if (authData.user && authData.session) {
                // Get driver profile data
                const { data: driver, error: driverError } = await supabase
                  .from("drivers")
                  .select("*")
                  .eq("id", authData.user.id)
                  .single();

                if (!driverError && driver) {
                  // Store driver data and session in store
                  const { loginDriver } = useUserStore.getState();

                  // Transform session to match store interface

                  loginDriver({
                    access_token: authData.session.access_token,
                    refresh_token: authData.session.refresh_token,
                    expires_in: authData.session.expires_in,
                    expires_at: authData.session.expires_at || 0,
                    token_type: authData.session.token_type,
                    user: driver,
                  });

                  // Show success modal instead of redirecting directly
                  setShowSuccessModal(true);
                  return;
                }
              }
            } catch (autoLoginError) {
              console.error("Auto-login error:", autoLoginError);
            }

            // Fallback: show success modal if auto-login fails
            setShowSuccessModal(true);
          } catch (error) {
            console.error("Signup error:", error);
            toast.error(
              error instanceof Error ? error.message : "Signup failed"
            );
          } finally {
            setSubmitting(false);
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
          setFieldValue,
          validateForm,
          setTouched,
        }) => (
          <div className="max-w-2xl mx-auto py-4">
            <div className="card-premium">
              <section className="mb-5">
                <h1 className="title3 mb-1">Complete Your Driver Profile</h1>
                <p className="text-text-primary text-sm">
                  Your phone number has been verified. Complete your profile to
                  get started.
                </p>
              </section>

              {/* Stepper */}

              <form onSubmit={handleSubmit} className="space-y-4">
                {step === 1 && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <ImageUploader
                          id="profilePicture"
                          label="Profile Picture"
                          value={values.profilePicture}
                          onChange={(file) => {
                            setFieldValue("profilePicture", file);
                          }}
                          error={errors.profilePicture}
                          touched={touched.profilePicture}
                        />
                        <p className="text-[10px] text-text-label2">
                          Face must be visible and clear
                        </p>
                      </div>
                      <ImageUploader
                        id="vehiclePicture"
                        label="Vehicle Picture"
                        value={values.vehiclePicture}
                        onChange={(file) => {
                          setFieldValue("vehiclePicture", file);
                        }}
                        error={errors.vehiclePicture}
                        touched={touched.vehiclePicture}
                      />
                    </div>
                    <p className="text-xs text-text-label2 -mt-2">
                      {`You may optionally add your TLC license or proof of rideshare
                      approval (Uber/Lyft screenshot) below to receive a verified
                      badge and attract more riders.`}
                      {`(We recommend blurring out or covering any personal information except name, vehicle, and expiration date.)`}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <ImageUploader
                        id="tlcDriverLicense"
                        label="TLC Driver License"
                        isOptional={true}
                        value={values.tlcDriverLicense}
                        onChange={(file) => {
                          setFieldValue("tlcDriverLicense", file);
                        }}
                        error={errors.tlcDriverLicense}
                        touched={touched.tlcDriverLicense}
                      />
                      <ImageUploader
                        id="tlcVehicleLicense"
                        label="Rideshare approval screenshot"
                        isOptional={true}
                        value={values.tlcVehicleLicense}
                        onChange={(file) => {
                          setFieldValue("tlcVehicleLicense", file);
                        }}
                        error={errors.tlcVehicleLicense}
                        touched={touched.tlcVehicleLicense}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id="firstName"
                        label="First Name"
                        placeholder="Enter your First Name"
                        value={values.firstName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.firstName}
                        touched={touched.firstName}
                      />
                      <TextInput
                        id="lastName"
                        label="Last Name"
                        placeholder="Enter your Last Name"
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
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.email}
                      touched={touched.email}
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
                      onTogglePasswordVisibility={() =>
                        setShowPassword(!showPassword)
                      }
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
                      onTogglePasswordVisibility={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    />

                    <Button
                      variant="primary"
                      className="mt-1"
                      type="button"
                      onClick={async () => {
                        const validationErrors = await validateForm();
                        const step1Fields = [
                          "profilePicture",
                          "vehiclePicture",
                          "firstName",
                          "lastName",
                          "email",
                          "password",
                          "confirmPassword",
                        ];
                        const hasStep1Errors = step1Fields.some(
                          (field) =>
                            (validationErrors as Record<string, unknown>)[field]
                        );
                        if (hasStep1Errors) {
                          setTouched(
                            step1Fields.reduce(
                              (acc, key) => ({ ...acc, [key]: true }),
                              {} as Record<string, boolean>
                            ),
                            true
                          );
                          toast.error(
                            "Please complete required fields before continuing."
                          );
                          return;
                        }
                        setStep(2);
                      }}
                    >
                      Next
                    </Button>
                  </>
                )}

                {step === 2 && (
                  <>
                    <PaymentMethodsField
                      selectedMethods={values.paymentMethods}
                      onSelectedMethodsChange={(methods) =>
                        setFieldValue("paymentMethods", methods)
                      }
                      customMethods={values.customPaymentMethods}
                      onCustomMethodsChange={(value) =>
                        setFieldValue("customPaymentMethods", value)
                      }
                      error={
                        typeof errors.paymentMethods === "string"
                          ? errors.paymentMethods
                          : undefined
                      }
                      touched={
                        Boolean(touched.paymentMethods) ||
                        Boolean(touched.customPaymentMethods)
                      }
                      className="space-y-2"
                    />

                    <div className="rounded-lg border border-borderColor bg-background2 p-3 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-text-primary">
                            Airport runs
                          </p>
                          <p className="text-xs text-text-label2 max-w-sm">
                            When this is on, riders can find you using the Airport filters.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={values.offersAirportRuns}
                          onClick={() => {
                            const nextValue = !values.offersAirportRuns;
                            setFieldValue("offersAirportRuns", nextValue);
                            if (!nextValue) {
                              setFieldValue("airportRuns", []);
                            }
                          }}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                            values.offersAirportRuns
                              ? "bg-primary"
                              : "bg-borderColor"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                              values.offersAirportRuns
                                ? "translate-x-5"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                      {values.offersAirportRuns && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {AIRPORTS.map((airport) => {
                              const code = airport.code;
                              const isSelected = values.airportRuns.includes(code);
                              return (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={() => {
                                    const updated = isSelected
                                      ? values.airportRuns.filter((item) => item !== code)
                                      : [...values.airportRuns, code];
                                    setFieldValue("airportRuns", updated);
                                    setTouched(
                                      {
                                        ...touched,
                                        airportRuns: true,
                                      },
                                      false
                                    );
                                  }}
                                  className={`rounded-full border-2 px-3 py-1 text-xs font-medium transition-colors ${
                                    isSelected
                                      ? "border-primary bg-primary text-white"
                                      : "border-borderColor bg-background2 text-text-label hover:border-primary"
                                  }`}
                                >
                                  {airport.label}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-xs text-text-label2">
                            Select all airports you regularly serve. Riders can filter for you by these airports on the main Driver feed.
                          </p>
                          {typeof errors.airportRuns === "string" && touched.airportRuns && (
                            <div className="text-red-500 text-xs font-medium">
                              {errors.airportRuns}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <Dropdown
                      id="vehicleType"
                      label="Vehicle Type"
                      options={vehicleOptions}
                      placeholder="Select your vehicle type"
                      value={values.vehicleType}
                      onChange={(value) => setFieldValue("vehicleType", value)}
                      onBlur={() => handleBlur("vehicleType")}
                      error={errors.vehicleType}
                      touched={touched.vehicleType}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <TextInput
                        id="hourlyRate"
                        label="Hourly rate"
                        placeholder="0"
                        type="number"
                        prefix="$"
                        value={values.hourlyRate}
                        onChange={handleChange}
                        onBlur={() => handleBlur("hourlyRate")}
                        error={errors.hourlyRate}
                        touched={touched.hourlyRate}
                      />
                      <TextInput
                        id="minHours"
                        label="Minimum hours"
                        placeholder="0"
                        type="number"
                        suffix="hours"
                        value={values.minHours}
                        onChange={handleChange}
                        onBlur={() => handleBlur("minHours")}
                        error={errors.minHours}
                        touched={touched.minHours}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <TextInput
                        id="dailyRate"
                        label="Daily rate"
                        placeholder="0"
                        type="number"
                        prefix="$"
                        value={values.dailyRate}
                        onChange={handleChange}
                        onBlur={() => handleBlur("dailyRate")}
                        error={errors.dailyRate}
                        touched={touched.dailyRate}
                      />
                      <div className="space-y-[7px] col-span-2">
                        <label className="text-sm text-text-label font-medium block">
                          {`Flexible hours (optional)`}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <Dropdown
                            id="flexibleHoursFrom"
                            label=""
                            isLable={false}
                            options={timeOptions}
                            placeholder="Start time"
                            value={values.flexibleHoursFrom}
                            onChange={(value) =>
                              setFieldValue("flexibleHoursFrom", value)
                            }
                            onBlur={() => handleBlur("flexibleHoursFrom")}
                            error={errors.flexibleHoursFrom}
                            touched={touched.flexibleHoursFrom}
                          />
                          <Dropdown
                            id="flexibleHoursTo"
                            label=""
                            isLable={false}
                            options={timeOptions}
                            placeholder="End time"
                            value={values.flexibleHoursTo}
                            onChange={(value) =>
                              setFieldValue("flexibleHoursTo", value)
                            }
                            onBlur={() => handleBlur("flexibleHoursTo")}
                            error={errors.flexibleHoursTo}
                            touched={touched.flexibleHoursTo}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-text-label font-medium block mb-2">
                        {`Days offered (optional)`}
                      </label>
                      <div className="grid grid-cols-7 gap-2">
                        {dayOptions.map((day) => (
                          <button
                            key={day.value}
                            type="button"
                            onClick={() => {
                              const newDays = values.availableDays?.includes(
                                day.value
                              )
                                ? values.availableDays?.filter(
                                    (d) => d !== day.value
                                  )
                                : [...(values.availableDays || []), day.value];
                              setFieldValue("availableDays", newDays);
                            }}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium transition-colors ${
                              values.availableDays?.includes(day.value)
                                ? "bg-primary text-white border-primary"
                                : "bg-background2 border-borderColor text-text-label hover:border-primary"
                            }`}
                          >
                            {day.label}
                          </button>
                        ))}
                      </div>
                      {errors.availableDays && touched.availableDays && (
                        <div className="text-red-500 text-xs mt-2 font-medium">
                          {errors.availableDays}
                        </div>
                      )}
                    </div>

                    <RouteSpecials
                      value={values.flatRouteSpecials}
                      onChange={(routeSpecials) =>
                        setFieldValue("flatRouteSpecials", routeSpecials)
                      }
                      error={
                        errors.flatRouteSpecials as FormikErrors<RouteSpecial[]>
                      }
                      touched={touched.flatRouteSpecials}
                    />

                    <DistanceRates
                      value={values.distanceRates}
                      onChange={(distanceRates) =>
                        setFieldValue("distanceRates", distanceRates)
                      }
                      error={
                        errors.distanceRates as FormikErrors<DistanceRate[]>
                      }
                      touched={!!touched.distanceRates}
                    />

                    <TextArea
                      id="promotionalText"
                      label="Promotional Text"
                      placeholder="Highlight deals or routes you offer (e.g. Offering $60 flat to JFK - no hidden fees!). Appears on your profile"
                      value={values.promotionalText}
                      onChange={handleChange}
                      error={errors.promotionalText}
                      touched={touched.promotionalText}
                      isOptional={true}
                    />

                    <div className="flex items-center gap-2 mt-1">
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => setStep(1)}
                      >
                        Back
                      </Button>
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Creating Profile..." : "Signup"}
                      </Button>
                    </div>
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
                  </>
                )}
              </form>

              <p className="text-xs text-text-label2 mt-5 leading-relaxed">
                Drivers using Pull-Up must comply with all local regulations,
                including TLC licensing, vehicle licensing, and insurance
                requirements. Pull-Up does not provide vehicles, drivers, or
                rides. All arrangements are private agreements between drivers
                and riders.
              </p>
            </div>
          </div>
        )}
      </Formik>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        title="Profile Created Successfully"
        subtitle="Your driver account has been created"
        status="Get Your QR Code!"
        description="Your driver profile has been created successfully. Get your unique QR code to start connecting with riders!"
        buttonText="Get My QR Code"
        onButtonClick={handleSuccessModalClose}
      />
    </div>
  );
};

export default DriverSignupPage;
