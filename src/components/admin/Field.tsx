import React from "react";

/** 라벨 + 컨트롤 1세트 — Admin 폼 공용. */
export default function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
        {label}
      </span>
      {children}
      {hint && (
        <span className="text-[10px] text-slate-400 mt-0.5 block">{hint}</span>
      )}
    </label>
  );
}

export function adminInputClass() {
  return "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
}
