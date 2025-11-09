"use client";
import React from "react";
import Button from "@/components/ui/global/Button";
import TextInput from "@/components/ui/form/TextInput";
import TextArea from "@/components/ui/form/TextArea";
import Dropdown from "@/components/ui/form/Dropdown";
import InfoField from "./InfoField";
import { VEHICLE_TYPES } from "@/constant/constant";
import PaymentMethodsField from "@/components/ui/form/PaymentMethodsField";
import {
  buildSerializedPaymentMethods,
  parsePaymentMethods,
  splitPaymentMethods,
} from "@/utils/paymentMethods";

const PaymentMethodsEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [customInput, setCustomInput] = React.useState<string>("");

  React.useEffect(() => {
    const methods = parsePaymentMethods(value);
    const { standard, custom } = splitPaymentMethods(methods);
    setSelected(standard);
    setCustomInput(custom.join(", "));
  }, [value]);

  const handleSelectedChange = (methods: string[]) => {
    setSelected(methods);
    onChange(buildSerializedPaymentMethods(methods, customInput));
  };

  const handleCustomChange = (input: string) => {
    setCustomInput(input);
    onChange(buildSerializedPaymentMethods(selected, input));
  };

  return (
    <PaymentMethodsField
      selectedMethods={selected}
      onSelectedMethodsChange={handleSelectedChange}
      customMethods={customInput}
      onCustomMethodsChange={handleCustomChange}
    />
  );
};

interface ProfileInfoSectionProps {
  formData: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    vehicle_type: string;
    hourly_rate: string;
    daily_rate: string;
    payment_methods: string;
    promotional_text: string;
  };
  editingFields: Set<string>;
  isSaving: boolean;
  tempFormData: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  onStartEdit: (field: string) => void;
  onSave: () => void;
  onCancelEdit: () => void;
  onDeleteClick: () => void;
}

const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({
  formData,
  editingFields,
  isSaving,
  tempFormData,
  onFieldChange,
  onStartEdit,
  onSave,
  onCancelEdit,
}) => {
  const vehicleOptions = VEHICLE_TYPES.map((vehicle) => ({
    value: vehicle.toLowerCase(),
    label: vehicle,
  }));

  // Helper to get current value (temp or form data)
  const getCurrentValue = (field: string) => {
    return editingFields.has(field) && tempFormData[field] !== undefined
      ? tempFormData[field]
      : formData[field as keyof typeof formData] || "";
  };

  // Only show buttons if ProfileInfoSection's own fields are being edited
  const profileInfoFields = [
    "name",
    "email",
    "phone",
    "vehicle_type",
    "hourly_rate",
    "daily_rate",
    "payment_methods",
    "promotional_text",
  ];
  const hasEdits = profileInfoFields.some((field) => editingFields.has(field));

  const paymentMethodsDisplay = React.useMemo(() => {
    const methods = parsePaymentMethods(formData.payment_methods);
    if (methods.length === 0) {
      return "cash app • venmo • zelle";
    }
    return methods.map((method) => method.toLowerCase()).join(" • ");
  }, [formData.payment_methods]);

  return (
    <div className="mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <InfoField
          label="Name"
          value={`${formData.first_name} ${formData.last_name}`}
          isEditing={editingFields.has("name")}
          editComponent={
            <div className="grid grid-cols-2 gap-2">
              <TextInput
                id="firstName"
                label=""
                placeholder="First Name"
                value={
                  tempFormData.first_name !== undefined
                    ? tempFormData.first_name
                    : formData.first_name
                }
                onChange={(e) => onFieldChange("first_name", e.target.value)}
              />
              <TextInput
                id="lastName"
                label=""
                placeholder="Last Name"
                value={
                  tempFormData.last_name !== undefined
                    ? tempFormData.last_name
                    : formData.last_name
                }
                onChange={(e) => onFieldChange("last_name", e.target.value)}
              />
            </div>
          }
          onEditClick={() => onStartEdit("name")}
        />

        <InfoField
          label="Email"
          value={formData.email}
          isEditing={editingFields.has("email")}
          editComponent={
            <TextInput
              id="email"
              label=""
              placeholder="Email"
              type="email"
              value={getCurrentValue("email")}
              onChange={(e) => onFieldChange("email", e.target.value)}
            />
          }
          onEditClick={() => onStartEdit("email")}
        />

        <InfoField
          label="Phone"
          value={formData.phone}
          isEditing={editingFields.has("phone")}
          editComponent={
            <TextInput
              id="phone"
              label=""
              placeholder="Phone"
              value={getCurrentValue("phone")}
              onChange={(e) => onFieldChange("phone", e.target.value)}
            />
          }
          onEditClick={() => onStartEdit("phone")}
        />

        <InfoField
          label="Vehicle Type"
          value={
            formData.vehicle_type
              ? formData.vehicle_type.charAt(0).toUpperCase() +
                formData.vehicle_type.slice(1)
              : ""
          }
          isEditing={editingFields.has("vehicle_type")}
          editComponent={
            <Dropdown
              id="vehicleType"
              label=""
              options={vehicleOptions}
              placeholder="Select vehicle type"
              value={getCurrentValue("vehicle_type")}
              onChange={(value) => onFieldChange("vehicle_type", value)}
            />
          }
          onEditClick={() => onStartEdit("vehicle_type")}
        />

        <InfoField
          label="Hourly Rate"
          value={formData.hourly_rate ? `$${formData.hourly_rate}` : ""}
          isEditing={editingFields.has("hourly_rate")}
          editComponent={
            <TextInput
              id="hourlyRate"
              label=""
              placeholder="0"
              type="number"
              prefix="$"
              value={getCurrentValue("hourly_rate")}
              onChange={(e) => onFieldChange("hourly_rate", e.target.value)}
            />
          }
          onEditClick={() => onStartEdit("hourly_rate")}
        />

        <InfoField
          label="Daily Rate"
          value={formData.daily_rate ? `$${formData.daily_rate}` : ""}
          isEditing={editingFields.has("daily_rate")}
          editComponent={
            <TextInput
              id="dailyRate"
              label=""
              placeholder="0"
              type="number"
              prefix="$"
              value={getCurrentValue("daily_rate")}
              onChange={(e) => onFieldChange("daily_rate", e.target.value)}
            />
          }
          onEditClick={() => onStartEdit("daily_rate")}
        />

        {/* <InfoField
          label="Flat Rate"
          value={formData.daily_rate ? `$${formData.daily_rate}` : ""}
          isEditing={false}
        /> */}

        <InfoField
          label="Payment"
          value={paymentMethodsDisplay}
          isEditing={editingFields.has("payment_methods")}
          editComponent={
            <PaymentMethodsEditor
              value={getCurrentValue("payment_methods")}
              onChange={(serialized) =>
                onFieldChange("payment_methods", serialized)
              }
            />
          }
          editContainerClassName="flex-1"
          onEditClick={() => onStartEdit("payment_methods")}
        />
      </div>

      <InfoField
        label="Promotional Text"
        value={formData.promotional_text}
        isEditing={editingFields.has("promotional_text")}
        editComponent={
          <TextArea
            id="promotionalText"
            label=""
            placeholder="Flat $25 JFK runs this weekend"
            value={getCurrentValue("promotional_text")}
            onChange={(e) => onFieldChange("promotional_text", e.target.value)}
          />
        }
        onEditClick={() => onStartEdit("promotional_text")}
      />
      <div className="flex items-center justify-end my-3.5">
        {hasEdits && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={onCancelEdit}
              className="!px-4 !py-2 !w-20"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={onSave}
              disabled={isSaving}
              className="!px-4 !py-2 !min-w-20"
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileInfoSection;
