"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUserStore } from "@/lib/store";
import Modal from "@/components/ui/global/Modal";
import TextInput from "@/components/ui/form/TextInput";
import Dropdown from "@/components/ui/form/Dropdown";
import TextArea from "@/components/ui/form/TextArea";
import Button from "@/components/ui/global/Button";

type PaymentType = "cash" | "zelle" | "venmo" | "cash_app" | "other";
type TripType = "street_hail" | "pull_up_lead" | "returning_client" | "other";
type TripStatus = "logged" | "draft" | "archived";

interface TripLog {
  id: string;
  driver_id: string;
  trip_date: string;
  trip_time: string;
  pickup_address: string;
  dropoff_address: string;
  fare_amount: number;
  payment_type: PaymentType;
  tlc_license_plate: string | null;
  trip_type: TripType;
  notes: string | null;
  status: TripStatus;
  created_at: string;
  updated_at: string;
}

interface TripLogFormState {
  tripDate: string;
  tripTime: string;
  pickupAddress: string;
  dropoffAddress: string;
  fareAmount: string;
  paymentType: PaymentType | "";
  tlcLicensePlate: string;
  tripType: TripType | "";
  notes: string;
}

const DEFAULT_FORM_STATE: TripLogFormState = {
  tripDate: "",
  tripTime: "",
  pickupAddress: "",
  dropoffAddress: "",
  fareAmount: "",
  paymentType: "",
  tlcLicensePlate: "",
  tripType: "",
  notes: "",
};

const PAYMENT_LABELS: Record<PaymentType, string> = {
  cash: "Cash",
  zelle: "Zelle",
  venmo: "Venmo",
  cash_app: "Cash App",
  other: "Other",
};

const TRIP_TYPE_LABELS: Record<TripType, string> = {
  street_hail: "Street Hail",
  pull_up_lead: "Pull-Up Lead",
  returning_client: "Returning Client",
  other: "Other",
};

const STATUS_LABELS: Record<TripStatus, { label: string; tone: string }> = {
  logged: { label: "Logged", tone: "bg-emerald-50 text-emerald-700" },
  draft: { label: "Draft", tone: "bg-amber-50 text-amber-700" },
  archived: { label: "Archived", tone: "bg-slate-100 text-slate-700" },
};

const PAYMENT_OPTIONS: { value: PaymentType; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "zelle", label: "Zelle" },
  { value: "venmo", label: "Venmo" },
  { value: "cash_app", label: "Cash App" },
  { value: "other", label: "Other" },
] ;

const TRIP_TYPE_OPTIONS: { value: TripType; label: string }[] = [
  { value: "street_hail", label: "Street Hail" },
  { value: "pull_up_lead", label: "Pull-Up Lead" },
  { value: "returning_client", label: "Returning Client" },
  { value: "other", label: "Other" },
] ;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value || 0
  );

const formatDate = (value: string) => {
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return value;
  }
};

const formatTime = (value: string) => {
  if (!value) return "";
  const [hours = "00", minutes = "00"] = value.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

export default function DriverTripLogPage() {
  const router = useRouter();
  const { isAuthenticated } = useUserStore();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tripLogs, setTripLogs] = useState<TripLog[]>([]);
  const [formState, setFormState] = useState<TripLogFormState>(DEFAULT_FORM_STATE);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [detailLog, setDetailLog] = useState<TripLog | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchTripLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/drivers/trip-logs");
      if (!response.ok) {
        throw new Error("Failed to load trip logs");
      }
      const result = (await response.json()) as { success: boolean; data: TripLog[] };
      if (result.success) {
        setTripLogs(result.data);
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to load trip logs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/driver/login");
      return;
    }
    void fetchTripLogs();
  }, [fetchTripLogs, isAuthenticated, router]);

  const resetForm = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    setEditingLogId(null);
  }, []);

  const handleInputChange = (
    field: keyof TripLogFormState,
    value: string
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formState.tripDate) {
      toast.error("Trip date is required");
      return false;
    }

    if (!formState.tripTime) {
      toast.error("Trip time is required");
      return false;
    }

    if (!formState.pickupAddress.trim() || !formState.dropoffAddress.trim()) {
      toast.error("Pickup and drop-off addresses are required");
      return false;
    }

    if (!formState.fareAmount.trim()) {
      toast.error("Fare amount is required");
      return false;
    }

    const fare = Number(formState.fareAmount);
    if (!Number.isFinite(fare) || fare < 0) {
      toast.error("Fare amount must be a positive number");
      return false;
    }

    if (!formState.paymentType) {
      toast.error("Select a payment type");
      return false;
    }

    if (!formState.tripType) {
      toast.error("Select a trip type");
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      tripDate: formState.tripDate,
      tripTime: formState.tripTime,
      pickupAddress: formState.pickupAddress.trim(),
      dropoffAddress: formState.dropoffAddress.trim(),
      fareAmount: Number(formState.fareAmount),
      paymentType: formState.paymentType,
      tlcLicensePlate: formState.tlcLicensePlate.trim() || null,
      tripType: formState.tripType,
      notes: formState.notes.trim() || null,
    };

    try {
      const response = await fetch(
        "/api/drivers/trip-logs",
        {
          method: editingLogId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            editingLogId
              ? { ...payload, logId: editingLogId }
              : payload
          ),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save trip log");
      }

      toast.success(editingLogId ? "Trip log updated" : "Trip log saved");
      resetForm();
      void fetchTripLogs();
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to save trip log");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (log: TripLog) => {
    setEditingLogId(log.id);
    setFormState({
      tripDate: log.trip_date,
      tripTime: log.trip_time.slice(0, 5),
      pickupAddress: log.pickup_address,
      dropoffAddress: log.dropoff_address,
      fareAmount: log.fare_amount.toString(),
      paymentType: log.payment_type,
      tlcLicensePlate: log.tlc_license_plate || "",
      tripType: log.trip_type,
      notes: log.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (log: TripLog) => {
    const confirmed = window.confirm(
      "Delete this trip log? This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      const response = await fetch("/api/drivers/trip-logs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId: log.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete trip log");
      }

      toast.success("Trip log deleted");
      if (editingLogId === log.id) {
        resetForm();
      }
      void fetchTripLogs();
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to delete trip log");
    }
  };

  const openDetail = (log: TripLog) => {
    setDetailLog(log);
    setIsDetailOpen(true);
  };

  const closeDetail = () => {
    setIsDetailOpen(false);
    setDetailLog(null);
  };

  const recentLogs = useMemo(() => tripLogs.slice(0, 20), [tripLogs]);

  return (
    <div className="min-h-screen">
      <div className="container-premium">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-[#111]">Trip Log</h1>
            <p className="text-sm text-[#6b7280]">
              Keep your TLC records up to date after every ride.
            </p>
          </div>
          <span className="inline-flex items-center justify-center rounded-full bg-[#f0e6ff] px-4 py-1 text-xs font-medium text-[#6A0DAD] w-fit">
            TLC Recordkeeping
          </span>
        </div>

        <section className="bg-white rounded-2xl shadow-lg border border-[#f0f0f2] p-6 mb-8">
          <header className="mb-6">
            <h2 className="text-lg font-semibold text-[#222] mb-1">
              {editingLogId ? "Update Trip" : "Add New Trip"}
            </h2>
            <p className="text-sm text-[#6b7280]">
              Enter your trip details immediately after each ride for TLC compliance.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                id="tripDate"
                label="Trip Date"
                type="date"
                value={formState.tripDate}
                onChange={(event) => handleInputChange("tripDate", event.target.value)}
                containerClassName=""
                className="bg-white"
                required
              />

              <TextInput
                id="tripTime"
                label="Trip Time"
                type="time"
                value={formState.tripTime}
                onChange={(event) => handleInputChange("tripTime", event.target.value)}
                className="bg-white"
                required
              />

              <TextInput
                id="pickupAddress"
                label="Pickup Address"
                placeholder="123 Main St, Queens, NY"
                value={formState.pickupAddress}
                onChange={(event) => handleInputChange("pickupAddress", event.target.value)}
                containerClassName="md:col-span-2"
                className="bg-white"
                required
              />

              <TextInput
                id="dropoffAddress"
                label="Drop-Off Address"
                placeholder="JFK Terminal 4, Queens, NY"
                value={formState.dropoffAddress}
                onChange={(event) => handleInputChange("dropoffAddress", event.target.value)}
                containerClassName="md:col-span-2"
                className="bg-white"
                required
              />

              <TextInput
                id="fareAmount"
                label="Fare Amount (USD)"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formState.fareAmount}
                onChange={(event) => handleInputChange("fareAmount", event.target.value)}
                className="bg-white"
                required
              />

              <Dropdown
                id="paymentType"
                label="Payment Type"
                options={PAYMENT_OPTIONS}
                value={formState.paymentType}
                onChange={(value) => handleInputChange("paymentType", value)}
                placeholder="Select"
              />

              <TextInput
                id="tlcLicensePlate"
                label="TLC License / Plate"
                placeholder="TLC # / Plate"
                value={formState.tlcLicensePlate}
                onChange={(event) => handleInputChange("tlcLicensePlate", event.target.value)}
                className="bg-white"
              />

              <Dropdown
                id="tripType"
                label="Trip Type"
                options={TRIP_TYPE_OPTIONS}
                value={formState.tripType}
                onChange={(value) => handleInputChange("tripType", value)}
                placeholder="Select"
              />

              <TextArea
                id="notes"
                label="Notes"
                placeholder="Extra stops, tolls, etc."
                value={formState.notes}
                onChange={(event) => handleInputChange("notes", event.target.value)}
                containerClassName="md:col-span-2"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
                disabled={isSubmitting}
                className="w-auto px-6 py-3 bg-[#f3f3f5] text-[#444] border-0 hover:bg-[#e4e4e8] shadow-none"
              >
                Clear
              </Button>
              <Button
                type="submit"
                variant="tertiary"
                disabled={isSubmitting}
                className="w-auto px-6 py-3 disabled:opacity-70"
              >
                {isSubmitting ? "Saving..." : editingLogId ? "Update Trip" : "Save Trip"}
              </Button>
            </div>
          </form>
        </section>

        <section className="bg-white rounded-2xl shadow-lg border border-[#f0f0f2] p-6">
          <header className="mb-6">
            <h2 className="text-lg font-semibold text-[#222]">Recent Trips</h2>
            <p className="text-sm text-[#6b7280]">
              Your last 20 logged trips. Export coming soon.
            </p>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="text-left border-b border-[#f0f0f2] bg-[#fafafa]">
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Date</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Time</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Pickup</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Drop-Off</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Fare</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Payment</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide">Status</th>
                  <th className="py-3 px-3 font-medium text-[#555] text-xs uppercase tracking-wide text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-[#6b7280]">
                      Loading trip logs...
                    </td>
                  </tr>
                ) : recentLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-[#6b7280]">
                      No trips logged yet. Start by adding your first trip above.
                    </td>
                  </tr>
                ) : (
                  recentLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-[#f5f5f7] hover:bg-[#faf9ff] transition"
                    >
                      <td className="py-3 px-3 text-[#333]">
                        {formatDate(log.trip_date)}
                      </td>
                      <td className="py-3 px-3 text-[#333]">
                        {formatTime(log.trip_time)}
                      </td>
                      <td className="py-3 px-3 text-[#333]">
                        <span className="truncate block max-w-[180px]" title={log.pickup_address}>
                          {log.pickup_address}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#333]">
                        <span className="truncate block max-w-[180px]" title={log.dropoff_address}>
                          {log.dropoff_address}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#333] font-medium">
                        {formatCurrency(log.fare_amount)}
                      </td>
                      <td className="py-3 px-3 text-[#333]">
                        {PAYMENT_LABELS[log.payment_type]}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_LABELS[log.status].tone}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {STATUS_LABELS[log.status].label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => openDetail(log)}
                            className="px-3 py-2 rounded-full border border-[#e4e4e8] text-[#4b5563] hover:bg-[#f3f4f6] transition"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(log)}
                            className="px-3 py-2 rounded-full border border-[#d6bbfb] text-[#6A0DAD] hover:bg-[#f0e6ff] transition"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(log)}
                            className="px-3 py-2 rounded-full border border-transparent text-[#dc2626] hover:bg-[#fee2e2] transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Modal isOpen={isDetailOpen} onClose={closeDetail} title="Trip Details" size="xl">
        {detailLog ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailItem label="Trip Date" value={formatDate(detailLog.trip_date)} />
              <DetailItem label="Trip Time" value={formatTime(detailLog.trip_time)} />
              <DetailItem label="Fare" value={formatCurrency(detailLog.fare_amount)} />
              <DetailItem
                label="Payment Type"
                value={PAYMENT_LABELS[detailLog.payment_type]}
              />
              <DetailItem
                label="Trip Type"
                value={TRIP_TYPE_LABELS[detailLog.trip_type]}
              />
              <DetailItem
                label="TLC License / Plate"
                value={detailLog.tlc_license_plate || "—"}
              />
            </div>

            <DetailItem
              label="Pickup Address"
              value={detailLog.pickup_address}
            />
            <DetailItem
              label="Drop-Off Address"
              value={detailLog.dropoff_address}
            />

            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
                Notes
              </span>
              <p className="mt-1 text-[#1f2937] whitespace-pre-line">
                {detailLog.notes ? detailLog.notes : "No additional notes."}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-[#6b7280]">No trip selected.</p>
        )}
      </Modal>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
        {label}
      </span>
      <span className="mt-1 text-[#1f2937]">{value}</span>
    </div>
  );
}

