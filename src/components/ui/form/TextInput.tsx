import EyeIcon from "./EyeIcon";

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label?: string;
  containerClassName?: string;
  error?: string;
  touched?: boolean;
  prefix?: string;
  suffix?: string;
  showPasswordToggle?: boolean;
  isPasswordVisible?: boolean;
  onTogglePasswordVisibility?: () => void;
  className?: string;
}

export default function TextInput({
  id,
  label,
  containerClassName,
  error,
  touched,
  placeholder,
  prefix,
  suffix,
  showPasswordToggle,
  isPasswordVisible,
  onTogglePasswordVisibility,
  type,
  className,
  ...props
}: TextInputProps) {
  // Truncate placeholder text if it's too long
  const truncatedPlaceholder = placeholder && placeholder.length > 20 
    ? placeholder.substring(0, 17) + "..." 
    : placeholder;

  // Determine the input type based on password toggle
  const inputType = showPasswordToggle ? (isPasswordVisible ? "text" : "password") : type || "text";
  
  // Debug logging (remove in production)

  return (
    <div className={containerClassName}>
      {label && (
        <label htmlFor={id} className="text-xs text-text-label font-medium mb-[7px] block">
          {label}
        </label>
      )}
      <div className="relative">
        {prefix && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-base font-normal pointer-events-none">
            {prefix}
          </div>
        )}
        <input
          className={`
            ${className}
            w-full h-12 ${prefix ? 'pl-8' : 'px-3'} ${(suffix || showPasswordToggle) ? 'pr-8' : 'pr-3'} py-3 
            bg-background2 border border-gray-200 
            rounded-[10px] 
            text-base font-normal
            placeholder:text-gray-400
            placeholder:text-sm
            focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
            transition-all duration-200
            ${error && touched ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
          `}
          type={inputType}
          id={id}
          placeholder={truncatedPlaceholder}
          {...props}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-base font-normal pointer-events-none">
            {suffix}
          </div>
        )}
        {showPasswordToggle && onTogglePasswordVisibility && (
          <EyeIcon
            isVisible={isPasswordVisible || false}
            onClick={onTogglePasswordVisibility}
          />
        )}
      </div>
      {error && touched && (
        <div className="text-red-500 text-xs mt-1 font-medium">{error}</div>
      )}
    </div>
  );
}
