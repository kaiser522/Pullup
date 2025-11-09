"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import { toast } from "sonner";

import Button from "@/components/ui/global/Button";
import TextInput from "@/components/ui/form/TextInput";
import { useUserStore } from "@/lib/store";
import { X } from "lucide-react";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const initialValues = {
  email: "",
  password: "",
};

interface UnifiedAuthContentProps {
  asCard?: boolean;
  onClose?: () => void;
}

const UnifiedAuthContent = ({
  asCard = true,
  onClose,
}: UnifiedAuthContentProps) => {
  const router = useRouter();
  const { loginDriver, loginRider } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRole, setActiveRole] = useState<"rider" | "driver">("rider");

  const handleLogin = async (values: typeof initialValues) => {
    setIsLoading(true);

    try {
      if (activeRole === "driver") {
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

        loginDriver({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
          expires_in: result.session.expires_in,
          expires_at: result.session.expires_at,
          token_type: result.session.token_type,
          user: result.data,
        });

        toast.success("Driver login successful");
        onClose?.();
        router.push("/");
      } else {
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

        loginRider(result.data, result.session);
        toast.success("Rider login successful");
        onClose?.();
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
    onClose?.();
    if (activeRole === "driver") {
      router.push("/phone-input?role=driver");
    } else {
      router.push("/phone-input?role=rider");
    }
  };

  const content = (
    <>
      <section className="mb-6">
        <div className="flex items-center justify-between">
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
          <button
            onClick={onClose}
            className="ml-4 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors absolute top-4 right-4 z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-text-primary text-sm">
          Sign in or create an account to get started
        </p>
      </section>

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
    </>
  );

  if (!asCard) {
    return content;
  }

  return <div className="card-premium">{content}</div>;
};

export default UnifiedAuthContent;
