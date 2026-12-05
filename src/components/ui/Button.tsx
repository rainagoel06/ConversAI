import { ButtonHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "plum";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#834760] text-white hover:bg-[#6F3A50] active:scale-[0.98] disabled:bg-[#834760]/40 shadow-xs",
  plum:
    "bg-[#3B2232] text-white hover:bg-[#4E2D43] active:scale-[0.98] disabled:bg-[#3B2232]/40 shadow-xs",
  secondary:
    "bg-[#F0D7DC] text-[#33202C] hover:bg-[#E8C9D1] active:scale-[0.98] disabled:bg-[#F0D7DC]/40",
  outline:
    "border border-[#E8D8DB] text-[#33202C] bg-white/70 hover:border-[#834760]/40 hover:bg-[#FAF2F2]",
  ghost: "text-[#33202C] hover:bg-[#F0D7DC]/50",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5 rounded-lg gap-1.5 font-medium",
  md: "text-sm px-4 py-2.5 rounded-xl gap-2 font-medium",
  lg: "text-base px-6 py-3 rounded-xl gap-2 font-medium",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center font-medium transition-all duration-150 disabled:cursor-not-allowed",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
export default Button;
