interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant: "primary" | "secondary" | "tertiary" | "outline";
}

function Button({
  children,
  variant,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled}
      title={disabled ? "Please fill in all fields" : ""}
      className={`
        disabled:cursor-not-allowed 
        px-6 py-4 
        rounded-full 
        w-full 
        font-semibold
        text-sm
        transition-all 
        duration-200
        hover:scale-[1.02]
        active:scale-[0.98]
        disabled:hover:scale-100
        disabled:active:scale-100
        ${className} 
        ${
          variant === "primary" 
            ? "bg-black text-white hover:bg-gray-800 disabled:text-gray-200" 
            : variant === "secondary" 
              ? "bg-white text-primary border border-gray-200 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
              : variant === "tertiary"
                ? "bg-primary text-white border disabled:bg-gray-100 disabled:text-gray-400"
                : "bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300"
        }
      `}
      style={{
        borderRadius: "var(--radius-full)",
        boxShadow: variant === "primary" ? "var(--shadow-md)" : "var(--shadow-sm)",
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
