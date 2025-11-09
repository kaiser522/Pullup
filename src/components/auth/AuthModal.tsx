"use client";

import UnifiedAuthContent from "./UnifiedAuthContent";
import Modal from "@/components/ui/global/Modal";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal = ({ isOpen, onClose }: AuthModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      showCloseButton={false}
      className="max-h-[95vh] overflow-y-auto"
    >
      <div className="max-w-2xl">
        <UnifiedAuthContent asCard={false} onClose={onClose} />
      </div>
    </Modal>
  );
};

export default AuthModal;

