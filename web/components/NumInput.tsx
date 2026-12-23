"use client";
import type { InputHTMLAttributes } from "react";

// Número no negativo: bloquea "-", "+" y "e", ignora la rueda del mouse y rechaza pegados negativos.
export default function NumInput({ min = 0, onChange, onKeyDown, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      type="number"
      min={min}
      onWheel={(e) => e.currentTarget.blur()}
      onKeyDown={(e) => { if (["-", "+", "e", "E"].includes(e.key)) e.preventDefault(); onKeyDown?.(e); }}
      onChange={(e) => { if (e.target.value.startsWith("-")) return; onChange?.(e); }}
    />
  );
}
