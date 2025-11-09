"use client";
import React, { useState } from "react";
import Button from "@/components/ui/global/Button";
import TextInput from "@/components/ui/form/TextInput";
import InfoField from "./InfoField";

interface AuthSectionProps {
  email: string;
  isEditing: boolean;
  isSaving: boolean;
  onEditClick: () => void;
  onSave: (currentPassword: string, newPassword: string) => Promise<void>;
  onCancel: () => void;
}

const AuthSection: React.FC<AuthSectionProps> = ({
  email,
  isEditing,
  isSaving,
  onEditClick,
  onSave,
  onCancel,
}) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    // Reset error
    setError("");

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password");
      return;
    }

    try {
      await onSave(currentPassword, newPassword);
      // Reset form on success
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
    } catch (err) {
      // Error handling is done in parent component via toast
    }
  };

  const handleCancel = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    onCancel();
  };

  return (
    <div className="">
      <div className="">
        <h3 className="text-lg font-semibold text-text-primary">Credentials</h3>
        <p className="text-xs text-text-label">Change your account password</p>
      </div>

      <div className="mt-2">
        <InfoField
          label="Email"
          value={email || "—"}
          isEditing={true}
          editComponent={
            <span className="text-sm text-text-primary">{email || "—"}</span>
          }
        />

        <InfoField
          label="Password"
          value="••••••••"
          isEditing={isEditing}
          editComponent={
            <div className="space-y-4 w-full max-w-md">
              <TextInput
                id="currentPassword"
                label="Current Password"
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                showPasswordToggle
                isPasswordVisible={showCurrentPassword}
                onTogglePasswordVisibility={() => setShowCurrentPassword(!showCurrentPassword)}
              />
              <TextInput
                id="newPassword"
                label="New Password"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                showPasswordToggle
                isPasswordVisible={showNewPassword}
                onTogglePasswordVisibility={() => setShowNewPassword(!showNewPassword)}
              />
              <TextInput
                id="confirmPassword"
                label="Confirm New Password"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                showPasswordToggle
                isPasswordVisible={showConfirmPassword}
                onTogglePasswordVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
              />
              {error && (
                <div className="text-red-500 text-sm font-medium">{error}</div>
              )}
            </div>
          }
          onEditClick={onEditClick}
        />
      </div>

      <div className="flex items-center justify-end my-3.5">
        {isEditing && (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleCancel}
              className="!px-4 !py-2 !w-20"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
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

export default AuthSection;

