import { EWALLET_OPTIONS } from "@/lib/constants";
import type { EwalletType } from "../types";

interface EwalletPickerProps {
  value?: EwalletType | null;
  onChange?: (value: EwalletType) => void;
}

/**
 * Pilihan e-wallet (kompatibel dengan antd Form.Item). Grid 2 kolom di mobile
 * agar label seperti "ShopeePay" tidak terpotong seperti pada Segmented.
 */
export function EwalletPicker({ value, onChange }: EwalletPickerProps) {
  return (
    <div role="radiogroup" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {EWALLET_OPTIONS.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange?.(option)}
            className={`h-10 cursor-pointer rounded-lg border px-2 font-sans text-sm font-semibold transition-colors ${
              active
                ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600"
                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
