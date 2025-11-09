"use client";

import React from "react";
import Modal from "@/components/ui/global/Modal";
import DriverPublicProfile, {
  PublicDriverProfileData,
} from "@/components/public/driver/DriverPublicProfile";

interface ProfilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  driver: PublicDriverProfileData;
}

const ProfilePreviewModal: React.FC<ProfilePreviewModalProps> = ({
  isOpen,
  onClose,
  driver,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Profile Preview"
      size="xl"
      className="max-h-[90vh] overflow-y-auto"
    >
      <div className="-m-6 max-h-[80vh] overflow-y-auto bg-background">
        <DriverPublicProfile driver={driver} disableViewLogging />
      </div>
    </Modal>
  );
};

export default ProfilePreviewModal;

