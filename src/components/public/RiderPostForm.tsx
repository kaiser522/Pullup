"use client";
import React from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import TextInput from "@/components/ui/form/TextInput";
// Dropdown removed in favor of segmented control
import TextArea from "@/components/ui/form/TextArea";
import Button from "@/components/ui/global/Button";
import CustomPhoneInput from "@/components/ui/global/PhoneInput";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { LuMapPin, LuCalendarClock } from "react-icons/lu";
import { CgEditBlackPoint } from "react-icons/cg";
import { GoTag } from "react-icons/go";
import { MdAttachMoney, MdOutlineAirlineSeatReclineNormal, MdOutlineMessage, MdPhoneAndroid } from "react-icons/md";
import Modal from "@/components/ui/global/Modal";
import RiderPostCard from "@/components/public/landing/RiderPostCard";
import type { RiderPost as FeedRiderPost } from "@/types/public";
import { BsLuggage } from "react-icons/bs";

type RideType = "one_time" | "round_trip" | "daily_commute";

export interface RiderPostFormValues {
  pickupLocation: string;
  destination: string;
  rideType: RideType;
  phone: string;
  notes?: string;
  dateTime?: string;
  passengers?: number;
  luggage?: string;
  budget?: number | string | null;
}

export interface RiderPostFormProps {
  initialValues?: Partial<RiderPostFormValues>;
  onSubmit?: (values: RiderPostFormValues) => Promise<void> | void;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const Step1Schema = Yup.object({
  pickupLocation: Yup.string().required("Pickup location is required"),
  destination: Yup.string().required("Destination is required"),
  rideType: Yup.mixed<RideType>()
    .oneOf(["one_time", "round_trip", "daily_commute"])
    .required(),
  phone: Yup.string().required("Phone number is required"),
  dateTime: Yup.string().optional(),
  passengers: Yup.number().min(1).max(10).optional(),
  luggage: Yup.string().optional(),
  budget: Yup.number()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === undefined || originalValue === null || originalValue === "") {
        return null;
      }
      const parsedValue = Number(originalValue);
      return Number.isNaN(parsedValue) ? value : parsedValue;
    })
    .min(0, "Budget cannot be negative")
    .max(10000, "Budget must be $10,000 or less")
    .optional(),
});

const FullSchema = Step1Schema.shape({
  notes: Yup.string().max(500, "Notes must be 500 characters or less"),
});

const rideTypeOptions = [
  { value: "one_time", label: "One-Time Ride (expires in 24 h)" },
  { value: "daily_commute", label: "Daily Commute" },
  { value: "round_trip", label: "Round Trip" },
];

const defaultValues: RiderPostFormValues = {
  pickupLocation: "",
  destination: "",
  rideType: "one_time",
  phone: "",
  notes: "",
  dateTime: "",
  passengers: 1,
  luggage: "",
  budget: "",
};

const parseBudgetValue = (budget: RiderPostFormValues["budget"]): number | null => {
  if (budget === undefined || budget === null) {
    return null;
  }

  if (typeof budget === "string") {
    const trimmed = budget.trim();
    if (!trimmed) {
      return null;
    }
    const numeric = Number(trimmed);
    return Number.isNaN(numeric) ? null : numeric;
  }

  if (typeof budget === "number") {
    return Number.isFinite(budget) ? budget : null;
  }

  return null;
};

const RiderPostForm: React.FC<RiderPostFormProps> = ({
  initialValues,
  onSubmit,
  onSuccess,
  onCancel,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editPostId = searchParams?.get("edit");
  const isEditMode = !!editPostId;

  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(isEditMode);
  const [editInitialValues, setEditInitialValues] = React.useState<Partial<RiderPostFormValues> | null>(null);

  // Fetch post data when in edit mode
  React.useEffect(() => {
    const fetchPostData = async () => {
      if (!isEditMode || !editPostId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/riders/rider-posts?id=${editPostId}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to fetch post");
        }

        const { data: post } = await res.json();
        
        // Format date_time for datetime-local input
        const dateTimeValue = post.date_time 
          ? new Date(post.date_time).toISOString().slice(0, 16)
          : "";

        setEditInitialValues({
          pickupLocation: post.pickup_location || "",
          destination: post.destination || "",
          rideType: post.ride_type || "one_time",
          phone: post.phone || "",
          notes: post.notes || "",
          dateTime: dateTimeValue,
          passengers: post.passengers || 1,
          luggage: post.luggage || "",
          budget:
            post.budget !== null && post.budget !== undefined && post.budget !== ""
              ? String(post.budget)
              : "",
        });
      } catch (error) {
        console.error("Error fetching post:", error);
        toast.error(error instanceof Error ? error.message : "Failed to load post");
        router.push("/rider/rider-post");
      } finally {
        setLoading(false);
      }
    };

    fetchPostData();
  }, [isEditMode, editPostId, router]);

  // Merge initial values with edit values
  const formInitialValues = React.useMemo(() => {
    return { ...defaultValues, ...(initialValues || {}), ...(editInitialValues || {}) };
  }, [initialValues, editInitialValues]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-text-primary">Loading post...</p>
      </div>
    );
  }

  return (
    <Formik<RiderPostFormValues>
      key={editPostId || "new"} // Reset form when editPostId changes
      initialValues={formInitialValues}
      validationSchema={FullSchema}
      enableReinitialize
      onSubmit={async (values, helpers) => {
        const budgetValue = parseBudgetValue(values.budget);
        const normalizedValues: RiderPostFormValues = {
          ...values,
          budget: budgetValue,
        };

        try {
          if (onSubmit) {
            await onSubmit(normalizedValues);
          } else {
            if (isEditMode && editPostId) {
              // Update existing post
              const res = await fetch("/api/riders/rider-posts", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  postId: editPostId,
                  pickupLocation: values.pickupLocation,
                  destination: values.destination,
                  rideType: values.rideType,
                  phone: values.phone,
                  notes: values.notes,
                  dateTime: values.dateTime || null,
                  passengers: values.passengers || null,
                  luggage: values.luggage || null,
                  budget: budgetValue,
                }),
              });
              if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Failed to update post");
              }
              toast.success("Ride request updated successfully");
            } else {
              // Create new post
              const res = await fetch("/api/riders/rider-posts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  pickupLocation: values.pickupLocation,
                  destination: values.destination,
                  rideType: values.rideType,
                  phone: values.phone,
                  notes: values.notes,
                  dateTime: values.dateTime || null,
                  passengers: values.passengers || null,
                  luggage: values.luggage || null,
                  budget: budgetValue,
                }),
              });
              if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Failed to create post");
              }
              toast.success("Ride request posted successfully");
            }
          }
          if (onSuccess) {
            onSuccess();
          } else {
            router.push("/");
          }
        } finally {
          helpers.setSubmitting(false);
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
      }) => (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <LuMapPin className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Pickup Location
              </span>
            </div>
            <TextInput
              id="pickupLocation"
              placeholder="Enter pickup borough or area (e.g. 'JFK Airport' or 'Queens – Jamaica Ave')"
              value={values.pickupLocation}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.pickupLocation}
              touched={touched.pickupLocation}
            />
          </div>

          {/* Date & Time */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <LuCalendarClock className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Date & Time
              </span>
            </div>
            <input
              id="dateTime"
              type="datetime-local"
              className="w-full h-12 px-3 py-3 bg-background2 border border-gray-200 rounded-[10px] text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
              value={values.dateTime || ""}
              onChange={(e) => setFieldValue("dateTime", e.target.value)}
            />
          </div>

          {/* Passengers and Luggage */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MdOutlineAirlineSeatReclineNormal className="w-5 h-5 text-text-primary" />
                <span className="text-sm font-medium text-text-primary">
                  Passengers
                </span>
              </div>
              <select
                id="passengers"
                className="w-full h-12 px-3 py-3 bg-background2 border border-gray-200 rounded-[10px] text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
                value={values.passengers ?? 1}
                onChange={(e) =>
                  setFieldValue("passengers", Number(e.target.value))
                }
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BsLuggage className="w-5 h-5 text-text-primary" />
                <span className="text-sm font-medium text-text-primary">
                  Luggage
                </span>
              </div>
              <TextInput
                id="luggage"
                placeholder="Describe any luggage"
                value={values.luggage}
                onChange={handleChange}
                onBlur={handleBlur}
                error={undefined}
                touched={false}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MdAttachMoney className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Estimated Budget (Optional)
              </span>
            </div>
            <TextInput
              id="budget"
              name="budget"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="Optional budget (USD)"
              value={values.budget ?? ""}
              onChange={(e) => {
                setFieldValue("budget", e.target.value);
              }}
              onBlur={handleBlur}
              prefix="$"
              error={errors.budget as string | undefined}
              touched={touched.budget}
            />
            <p className="text-[11px] text-text-label2">
              Drivers see this number to understand your expectations.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CgEditBlackPoint className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Destination
              </span>
            </div>
            <TextInput
              id="destination"
              placeholder="Where do you need to go? (e.g., 'Manhattan – Times Square' or Laudia Airport)"
              value={values.destination}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.destination}
              touched={touched.destination}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <GoTag className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">Ride Type</span>
            </div>
            <div className="bg-background2 border border-gray-200 rounded-[10px] p-1 flex gap-1">
              {rideTypeOptions.map((opt) => {
                const active = values.rideType === (opt.value as string);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFieldValue("rideType", opt.value)}
                    className={`flex-1 h-10 rounded-md text-xs font-medium transition-all duration-200 ${
                      active
                        ? "bg-white shadow-sm text-primary border border-primary"
                        : "text-text-primary hover:bg-white/60"
                    }`}
                  >
                    {opt.label.replace(" (expires in 24 h)", "")}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-text-label2">Optional for daily commutes; required for one-time or round trips.</p>
            {errors.rideType && touched.rideType && (
              <div className="text-red-500 text-xs font-medium">{errors.rideType}</div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MdPhoneAndroid className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Phone Number
              </span>
            </div>
            <CustomPhoneInput
              value={values.phone}
              onChange={(v) => setFieldValue("phone", v)}
              error={
                touched.phone ? (errors.phone as string | undefined) : undefined
              }
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MdOutlineMessage className="w-5 h-5 text-text-primary" />
              <span className="text-sm font-medium text-text-primary">
                Notes (Optional)
              </span>
            </div>
            <TextArea
              id="notes"
              label=""
              placeholder="Add details for the driver (e.g., '2 passengers with luggage' or 'early morning airport drop')"
              value={values.notes}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.notes}
              touched={touched.notes}
              // isOptional={true}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setIsPreviewOpen(true)} className="px-5">
              Preview
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting} className="px-5 shadow-sm">
              {isSubmitting 
                ? (isEditMode ? "Updating..." : "Posting...") 
                : (isEditMode ? "Update Ride" : "Post Ride")}
            </Button>
            {onCancel && (
              <Button variant="secondary" type="button" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>

          <p className="text-xs text-text-label2 mt-2">
            Your number is verified via text before the post goes live.
          </p>

          <Modal
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            title="Preview Ride Request"
            size="lg"
          >
            {(() => {
              const rideTypeLabel =
                rideTypeOptions.find((o) => o.value === values.rideType)?.label || "One-Time Ride";
              const rideTime = values.dateTime
                ? new Date(values.dateTime).toLocaleString()
                : "As soon as possible";
              const sanitizedPreviewBudget = parseBudgetValue(values.budget);
              const previewPost: FeedRiderPost = {
                id: editPostId || "preview",
                pickupLocation: values.pickupLocation || "Pickup",
                destination: values.destination || "Destination",
                rideType: rideTypeLabel,
                rideTime,
                phoneNumber: values.phone,
                notes: values.notes,
                user: "You",
                passengers: values.passengers ?? 1,
                budget: sanitizedPreviewBudget,
                createdAt: new Date().toISOString(),
              };
              return (
                <div className="max-w-md">
                  <RiderPostCard post={previewPost} index={0} />
                </div>
              );
            })()}
          </Modal>
        </form>
      )}
    </Formik>
  );
};

export default RiderPostForm;
