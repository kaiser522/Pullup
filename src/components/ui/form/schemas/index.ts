import * as yup from "yup";
import { parseCustomMethodsInput } from "@/utils/paymentMethods";
import { AIRPORT_CODES } from "@/constant/constant";

export const SignupSchema = yup.object({
  firstName: yup
    .string()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces"),

  lastName: yup
    .string()
    .required("Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces"),

  email: yup
    .string()
    .required("Email is required")
    .email("Please enter a valid email address")
    .max(100, "Email must be less than 100 characters"),

  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must be less than 100 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),

  confirmPassword: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref("password")], "Passwords must match"),

  vehicleType: yup
    .string()
    .required("Please select a vehicle type")
    .oneOf(
      ["sedan", "suv", "truck", "van", "motorcycle"],
      "Please select a valid vehicle type"
    ),

  hourlyRate: yup
    .string()
    .required("Hourly rate is required")
    .test("is-number", "Hourly rate must be a valid number", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return !isNaN(num) && num >= 0;
    })
    .test("min-rate", "Hourly rate must be at least $1", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num >= 1;
    })
    .test("max-rate", "Hourly rate must be less than $1000", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num <= 1000;
    }),

  minHours: yup
    .string()
    .required("Minimum hours is required")
    .test("is-number", "Minimum hours must be a valid number", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return !isNaN(num) && num >= 0;
    })
    .test("min-hours", "Minimum hours must be at least 1", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num >= 1;
    })
    .test("max-hours", "Minimum hours must be less than 24", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num <= 24;
    }),

  dailyRate: yup
    .string()
    .required("Daily rate is required")
    .test("is-number", "Daily rate must be a valid number", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return !isNaN(num) && num >= 0;
    })
    .test("min-rate", "Daily rate must be at least $10", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num >= 10;
    })
    .test("max-rate", "Daily rate must be less than $5000", (value) => {
      if (!value) return false;
      const num = parseFloat(value);
      return num <= 5000;
    })
    .test(
      "daily-vs-hourly",
      "Daily rate should be reasonable compared to hourly rate",
      function (value) {
        const { hourlyRate } = this.parent;
        if (!value || !hourlyRate) return true;

        const daily = parseFloat(value);
        const hourly = parseFloat(hourlyRate);

        // Daily rate should be at least 4x hourly rate (assuming 4-8 hour days)
        // and not more than 12x hourly rate (assuming 12 hour days)
        return daily >= hourly * 4 && daily <= hourly * 12;
      }
    ),

  flexibleHoursFrom: yup
    .string()
    .matches(
      /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
      "Please select a valid start time"
    )
    .test(
      "both-or-neither",
      "Both start and end times must be provided together",
      function (value) {
        const { flexibleHoursTo } = this.parent;
        // If one is provided, both must be provided
        if ((value && !flexibleHoursTo) || (!value && flexibleHoursTo)) {
          return false;
        }
        return true;
      }
    ),

  flexibleHoursTo: yup
    .string()
    .matches(
      /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
      "Please select a valid end time"
    )
    .test("time-order", "End time must be after start time", function (value) {
      const { flexibleHoursFrom } = this.parent;
      if (!value || !flexibleHoursFrom) return true;

      // Convert 24-hour format to minutes for comparison
      const parseTime = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(":").map(Number);
        return hours * 60 + minutes;
      };

      const fromMinutes = parseTime(flexibleHoursFrom);
      const toMinutes = parseTime(value);

      return toMinutes > fromMinutes;
    }),

  availableDays: yup
    .array(yup.string())
    .nullable()
    .notRequired()
    .test("valid-days", "Please select valid days", (value) => {
      // Allow null, undefined, or empty array
      if (!value || !Array.isArray(value) || value.length === 0) return true;

      const validDays = [
        "no available",
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];

      return value.every((day) => day && validDays.includes(day));
    }),

  flatRouteSpecials: yup
    .array()
    .of(
      yup.object({
        id: yup.string().required(),
        from: yup.string().required("From location is required"),
        to: yup.string().required("To location is required"),
        cost: yup
          .string()
          .required("Cost is required")
          .test("is-number", "Cost must be a valid number", (value) => {
            if (!value) return false;
            const num = parseFloat(value.replace("$", ""));
            return !isNaN(num) && num >= 0;
          })
          .test("min-cost", "Cost must be at least $1", (value) => {
            if (!value) return false;
            const num = parseFloat(value.replace("$", ""));
            return num >= 1;
          }),
      })
    )
    .test(
      "no-empty-entries",
      "All route specials must be complete",
      (value) => {
        if (!value || value.length === 0) return true; // Optional field
        return value.every(
          (route) =>
            route &&
            route.from &&
            route.to &&
            route.cost &&
            route.from.trim() &&
            route.to.trim() &&
            route.cost.trim()
        );
      }
    ),

  distanceRates: yup
    .array()
    .of(
      yup.object({
        id: yup.string().required(),
        name: yup.string().required(),
        distanceRange: yup.string().required(),
        price: yup
          .string()
          .required("Price is required")
          .test("is-number", "Price must be a valid number", (value) => {
            if (!value) return false;
            const num = parseFloat(value);
            return !isNaN(num) && num >= 0;
          })
          .test("min-price", "Price must be at least $1", (value) => {
            if (!value) return false;
            const num = parseFloat(value);
            return num >= 1;
          })
          .test("max-price", "Price must be less than $1000", (value) => {
            if (!value) return false;
            const num = parseFloat(value);
            return num <= 1000;
          }),
      })
    )
    .test(
      "no-empty-entries",
      "All distance rates must be complete",
      (value) => {
        if (!value || value.length === 0) return true; // Optional field
        return value.every(
          (rate) =>
            rate &&
            rate.id &&
            rate.name &&
            rate.distanceRange &&
            rate.price &&
            rate.price.trim()
        );
      }
    ),

  promotionalText: yup
    .string()
    .max(300, "Promotional text must be less than 300 characters"),

  offersAirportRuns: yup.boolean(),

  airportRuns: yup
    .array(yup.string().oneOf(AIRPORT_CODES))
    .default([])
    .when("offersAirportRuns", {
      is: true,
      then: (schema) =>
        schema
          .min(1, "Select at least one airport")
          .required("Select at least one airport"),
      otherwise: (schema) => schema.notRequired(),
    }),

  paymentMethods: yup
    .array(yup.string())
    .test(
      "payment-methods-required",
      "Select at least one payment method",
      function (value) {
        const { customPaymentMethods } = this.parent as {
          customPaymentMethods?: string;
        };

        const hasSelected = Array.isArray(value) && value.length > 0;
        const hasCustom =
          typeof customPaymentMethods === "string" &&
          parseCustomMethodsInput(customPaymentMethods).length > 0;

        return hasSelected || hasCustom;
      }
    ),

  customPaymentMethods: yup
    .string()
    .max(120, "Payment methods must be less than 120 characters"),

  profilePicture: yup
    .mixed<File>()
    .required("Profile picture is required")
    .test("file-type", "Profile picture must be an image file", (value) => {
      if (!value) return false;
      return value instanceof File && value.type.startsWith("image/");
    })
    .test("file-size", "Profile picture must be less than 5MB", (value) => {
      if (!value) return false;
      return value instanceof File && value.size <= 5 * 1024 * 1024; // 5MB
    }),

  vehiclePicture: yup
    .mixed<File>()
    .required("Vehicle picture is required")
    .test("file-type", "Vehicle picture must be an image file", (value) => {
      if (!value) return false;
      return value instanceof File && value.type.startsWith("image/");
    })
    .test("file-size", "Vehicle picture must be less than 5MB", (value) => {
      if (!value) return false;
      return value instanceof File && value.size <= 5 * 1024 * 1024; // 5MB
    }),

  tlcDriverLicense: yup
    .mixed<File>()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .notRequired()
    .test("file-type", "TLC Driver License must be an image file", (value) => {
      if (!value) return true; // skip if empty
      return value instanceof File && value.type.startsWith("image/");
    })
    .test("file-size", "TLC Driver License must be less than 5MB", (value) => {
      if (!value) return true; // skip if empty
      return value instanceof File && value.size <= 5 * 1024 * 1024;
    }),

  tlcVehicleLicense: yup
    .mixed<File>()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .notRequired()
    .test("file-type", "TLC Vehicle License must be an image file", (value) => {
      if (!value) return true; // skip if empty
      return value instanceof File && value.type.startsWith("image/");
    })
    .test("file-size", "TLC Vehicle License must be less than 5MB", (value) => {
      if (!value) return true; // skip if empty
      return value instanceof File && value.size <= 5 * 1024 * 1024;
    }),
});
