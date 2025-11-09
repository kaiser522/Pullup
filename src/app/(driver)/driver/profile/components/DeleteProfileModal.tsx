"use client";
import React from "react";
import Modal from "@/components/ui/global/Modal";
import Button from "@/components/ui/global/Button";

interface DeleteProfileModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteProfileModal: React.FC<DeleteProfileModalProps> = ({
  isOpen,
  isDeleting,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Profile">
      <div className="space-y-4">
        <p className="text-sm text-text-primary">
          Are you sure you want to delete your profile? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={onClose} className="!w-auto !px-4">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            disabled={isDeleting}
            className="!w-auto !px-4 !bg-red-600 hover:!bg-red-700"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteProfileModal;
