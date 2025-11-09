"use client";
import React from "react";
import { Pencil } from "lucide-react";
import { FiEdit } from "react-icons/fi";

interface InfoFieldProps {
  label: string;
  value: string;
  isEditing: boolean;
  editComponent?: React.ReactNode;
  onEditClick?: () => void;
  editContainerClassName?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({
  label,
  value,
  isEditing,
  editComponent,
  onEditClick,
  editContainerClassName,
}) => {
  const containerClassName = editContainerClassName || "flex-1 max-w-xs";

  return (
    <div className="flex items-center gap-2 border-b border-borderColor py-3.5">
      <label className="text-xs text-text-label font-medium">{label}:</label>
      <div className="flex-1 flex items-center gap-2">
        {isEditing && editComponent ? (
          <div className={containerClassName}>{editComponent}</div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <span className="text-sm text-text-primary text-right">{value || "—"}</span>
            {onEditClick && (
              <button
                type="button"
                onClick={onEditClick}
                className="p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded transition-colors"
                title="Edit"
              >
                <FiEdit className="w-4 h-4 text-[#E5E5E5]" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoField;
