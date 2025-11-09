export default function JoinPoint({
  title,
  description,
  Icon,
  size = "md",
}: {
  title: string;
  description: string;
  Icon: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  return (
    <div className="w-full flex items-center  gap-4">
      <div className={`${
        size === "sm" ? "w-5 h-5" : 
        size === "lg" ? "w-8 h-8" : 
        size === "xl" ? "w-8 h-8" :
        "w-6 h-6"
      }  flex-shrink-0 flex items-center justify-center [&>*]:w-full [&>*]:h-full `}>
        {Icon}
      </div>
      <div className="flex-1">
        <h3 className="text-sm !font-bold font-plus-jakarta">{title}</h3>
        <p 
          className="font-inter font-normal"
          style={{
            fontSize: '11.78px',
            lineHeight: '134%',
            letterSpacing: '-2%'
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
