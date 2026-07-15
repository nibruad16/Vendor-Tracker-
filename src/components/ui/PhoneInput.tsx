import type { InputHTMLAttributes } from "react";
import { toLocalPhoneDigits } from "@/lib/phone";

type PhoneInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  error?: string;
  defaultPhone?: string;
};

export function PhoneInput({
  label,
  error,
  id,
  name = "phone",
  defaultPhone,
  defaultValue,
  className = "",
  required,
  ...props
}: PhoneInputProps) {
  const inputId = id ?? name;
  const localDefault =
    defaultPhone !== undefined
      ? toLocalPhoneDigits(defaultPhone)
      : typeof defaultValue === "string"
        ? toLocalPhoneDigits(defaultValue)
        : "";

  return (
    <label htmlFor={inputId} className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <div className="flex overflow-hidden rounded-xl border border-border bg-card focus-within:ring-2 focus-within:ring-primary">
        <span className="flex items-center border-r border-border bg-[var(--bayn-green-light)] px-3 py-3 font-semibold text-accent">
          +251
        </span>
        <input
          id={inputId}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="911234567"
          maxLength={9}
          pattern="9[0-9]{8}"
          defaultValue={localDefault}
          required={required}
          className={`min-w-0 flex-1 bg-transparent px-3 py-3 outline-none ${className}`}
          {...props}
        />
      </div>
      <span className="text-xs text-muted">Enter 9 digits without the leading 0</span>
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </label>
  );
}
