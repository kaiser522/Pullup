"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import TextInput from "@/components/ui/form/TextInput";
import Button from "@/components/ui/global/Button";
import { Formik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const RiderLoginPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initialValues = {
    email: "",
    password: "",
  };

  const handleSubmit = async (values: typeof initialValues) => {
    setIsLoading(true);
    
    try {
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

      console.log('Rider login result:', result);
      
      // TODO: Store rider data in store and redirect to dashboard
      router.push("/rider/dashboard");
      
    } catch (error) {
      console.error("Rider login error:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container-premium">
      <div className="max-w-md mx-auto py-8">
        <div className="card-premium">
          <section className="mb-6">
            <h1 className="title3 mb-2">Rider Login</h1>
            <p className="text-text-primary text-sm">
              Sign in to find and book drivers near you.
            </p>
          </section>

          <Formik
            initialValues={initialValues}
            validationSchema={LoginSchema}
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

                <Button
                  variant="primary"
                  className="w-full mt-6"
                  type="submit"
                  disabled={isSubmitting || isLoading}
                >
                  {isSubmitting || isLoading ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            )}
          </Formik>

          <div className="mt-6 text-center">
            <p className="text-sm text-text-label2">
              {`Don't have an account?`}{" "}
              <button
                onClick={() => router.push("/phone-verification?role=rider")}
                className="text-primary hover:underline"
              >
                Sign up here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiderLoginPage;
