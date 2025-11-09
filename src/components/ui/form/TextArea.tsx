interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  containerClassName?: string;
  error?: string;
  touched?: boolean;
  isOptional?: boolean;
}

export default function TextArea({
  id,
  label,
  containerClassName,
  error,
  touched,
  isOptional = false,
  placeholder,
  ...props
}: TextAreaProps) {
  return (
    <div className={containerClassName}>
      <label htmlFor={id} className="text-xs text-text-label font-medium mb-[7px] block">
        {label}
        {isOptional && <span className="text-xs text-gray-400 ml-1">{`(Optional)`}</span>}
      </label>
      <textarea
        className={`
          w-full h-28 px-3 py-3 
          bg-background border border-gray-200 
          rounded-lg 
          text-base font-normal
          placeholder:text-text-label2 placeholder:text-sm placeholder:leading-relaxed
          focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20
          transition-all duration-200
          resize-none
          ${error && touched ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
        `}
        id={id}
        placeholder={placeholder}
        {...props}
      />
      {error && touched && (
        <div className="text-red-500 text-xs mt-2 font-medium">{error}</div>
      )}
    </div>
  );
}
