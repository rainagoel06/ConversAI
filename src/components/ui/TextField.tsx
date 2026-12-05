import { InputHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-[#33202C]">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            "w-full rounded-xl border bg-[#FAF2F2] px-4 py-2.5 text-[15px] text-[#33202C] placeholder:text-[#887581]/60 transition-all duration-150",
            "focus:outline-none focus:ring-2 focus:ring-[#834760]/40 focus:border-[#834760] focus:bg-white",
            error ? "border-[#834760]" : "border-[#E8D8DB]",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-[#834760]">{error}</p>}
      </div>
    );
  }
);

TextField.displayName = "TextField";
export default TextField;
