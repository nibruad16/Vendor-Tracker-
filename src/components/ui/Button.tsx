import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  fullWidth?: boolean;
};

const variants = {
  primary:
    "bg-primary text-white hover:bg-[var(--primary-hover)] disabled:opacity-60",
  secondary:
    "bg-card text-foreground border border-border hover:bg-[var(--bayn-green-light)] disabled:opacity-60",
  danger:
    "bg-danger text-white hover:bg-red-700 disabled:opacity-60",
};

export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
