"use client";

import type { ChangeEvent, JSX } from "react";
import { TextField } from "@/components/input";

type AmountInputProps = {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  defaultValue?: number | string;
  disabled?: boolean;
};

function formatThousandDots(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  if (digits.length === 0) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function AmountInput({
  id,
  name,
  label,
  placeholder = "50.000",
  defaultValue,
  disabled,
}: AmountInputProps): JSX.Element {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const input = event.currentTarget;
    const formatted = formatThousandDots(input.value);
    if (input.value !== formatted) {
      input.value = formatted;
    }
  }

  const initialValue =
    defaultValue === undefined ? undefined : formatThousandDots(String(defaultValue));

  return (
    <TextField
      id={id}
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      label={label}
      placeholder={placeholder}
      defaultValue={initialValue}
      required
      disabled={disabled}
      onChange={handleChange}
    />
  );
}
