"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/lib/store";
import TextInput from "@/components/ui/form/TextInput";
import Button from "@/components/ui/global/Button";
import { Formik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const UnifiedAuthPage = () => {
  const router = useRouter();
  const { loginDriver, loginRider } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRole, setActiveRole] = useState<"rider" | "driver">("rider");

  const initialValues = {
    email: "",
    password: "",
  };

  const handleLogin = async (values: typeof initialValues) => {
    setIsLoading(true);

    try {
      if (activeRole === "driver") {
        // Driver login logic - use API route for proper cookie handling
        const response = await fetch("/api/drivers/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: values.email,
            password: values.password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Login failed");
        }

        // API route sets cookies automatically via createServerClient
        // Ensure Supabase client session is established on the client
        const { error: driverSessionError } = await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        });

        if (driverSessionError) {
          throw new Error(driverSessionError.message);
        }

        // Now update the store with driver data
        loginDriver({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
          expires_in: result.session.expires_in,
          expires_at: result.session.expires_at,
          token_type: result.session.token_type,
          user: result.data, // Full driver object with snake_case fields
        });

        toast.success("Driver login successful");
        router.push("/");
      } else {
        // Rider login logic
        const response = await fetch("/api/riders/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: values.email,
            password: values.password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Login failed");
        }
        const { error: riderSessionError } = await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        });

        if (riderSessionError) {
          throw new Error(riderSessionError.message);
        }

        loginRider(result.data, result.session);
        toast.success("Rider login successful");
        router.push("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = () => {
    if (activeRole === "driver") {
      router.push("/phone-input?role=driver");
    } else {
      router.push("/phone-input?role=rider");
    }
  };

  return (
    <div className="container-premium pt-3">
      <div className="max-w-2xl mx-auto">
        <div className="card-premium">
          <section className="mb-6">
            <div className="w-[90px] h-7 mb-2">
              <Image
                src={"/logo.svg"}
                alt="logo"
                height={0}
                width={0}
                sizes="100vw"
                className="w-full h-full object-cover mix-blend-multiply"
              />
            </div>
            <p className="text-text-primary text-sm">
              Sign in or create an account to get started
            </p>
          </section>

          {/* Role Selection */}
          <div className="mb-6">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setActiveRole("rider")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeRole === "rider"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Rider
              </button>
              <button
                type="button"
                onClick={() => setActiveRole("driver")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeRole === "driver"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Driver
              </button>
            </div>
          </div>

          {/* Login Form */}
          <Formik
            initialValues={initialValues}
            validationSchema={LoginSchema}
            onSubmit={handleLogin}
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

                <div className="relative space-y-2 flex flex-col">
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
                  <button
                    type="button"
                    onClick={() => router.push("/forgot-password")}
                    className="text-sm text-primary hover:underline self-end"
                  >
                    forgot password?
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="primary"
                    className="w-full"
                    type="submit"
                    disabled={isSubmitting || isLoading}
                  >
                    {isSubmitting || isLoading ? "Signing In..." : "Login"}
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={handleSignup}
                  >
                    Sign Up
                  </Button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default UnifiedAuthPage;
