"use client";

import { useEffect, useCallback } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "adult" | "kids";
};

const ADULT_SIZES = [
  { size: "S", chest: "86-91", waist: "71-76", height: "165-170" },
  { size: "M", chest: "91-97", waist: "76-81", height: "170-175" },
  { size: "L", chest: "97-102", waist: "81-86", height: "175-180" },
  { size: "XL", chest: "102-107", waist: "86-91", height: "180-185" },
  { size: "XXL", chest: "107-112", waist: "91-96", height: "185-190" },
];

const KIDS_SIZES = [
  { size: "16", age: "3-4 anni", height: "98-104", chest: "53-56" },
  { size: "18", age: "4-5 anni", height: "104-110", chest: "56-58" },
  { size: "20", age: "5-6 anni", height: "110-116", chest: "58-60" },
  { size: "22", age: "6-7 anni", height: "116-122", chest: "60-62" },
  { size: "24", age: "7-8 anni", height: "122-128", chest: "62-64" },
  { size: "26", age: "8-9 anni", height: "128-134", chest: "64-66" },
  { size: "28", age: "10-13 anni", height: "134-152", chest: "66-76" },
];

export default function SizeGuidePopup({ isOpen, onClose, defaultTab = "adult" }: Props) {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl animate-[slideUp_0.3s_ease-out] overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-[#1D2939]">Guida alle Taglie</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
            aria-label="Chiudi"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content with tabs */}
        <div className="max-h-[calc(90vh-80px)] overflow-y-auto p-6">
          {/* Tab navigation handled by CSS :target or we use details/summary */}
          <div className="space-y-8">
            {/* Adult Sizes */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#1D2939]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D2939] text-xs text-white">A</span>
                Taglie Adulto
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[400px] text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-[#475467]">
                      <th className="px-4 py-3">Taglia</th>
                      <th className="px-4 py-3">Petto (cm)</th>
                      <th className="px-4 py-3">Vita (cm)</th>
                      <th className="px-4 py-3">Altezza (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ADULT_SIZES.map((row) => (
                      <tr key={row.size} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-[#1D2939]">{row.size}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.chest}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.waist}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.height}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Kids Sizes */}
            <div>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#1D2939]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#dc2626] text-xs text-white">B</span>
                Taglie Bambino
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[400px] text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-[#475467]">
                      <th className="px-4 py-3">Taglia</th>
                      <th className="px-4 py-3">Età</th>
                      <th className="px-4 py-3">Altezza (cm)</th>
                      <th className="px-4 py-3">Petto (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {KIDS_SIZES.map((row) => (
                      <tr key={row.size} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-[#1D2939]">{row.size}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.age}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.height}</td>
                        <td className="px-4 py-3 text-[#475467]">{row.chest}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* How to measure */}
            <div className="rounded-xl bg-gray-50 p-5">
              <h3 className="mb-3 text-base font-bold text-[#1D2939]">Come prendere le misure</h3>
              <ul className="space-y-2 text-sm text-[#475467]">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1D2939] text-[10px] font-bold text-white">1</span>
                  <span><strong>Petto:</strong> Misura la circonferenza nel punto più ampio del torace.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1D2939] text-[10px] font-bold text-white">2</span>
                  <span><strong>Vita:</strong> Misura la circonferenza nel punto più stretto della vita.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1D2939] text-[10px] font-bold text-white">3</span>
                  <span><strong>Altezza:</strong> Misura dalla testa ai piedi stando in piedi dritto.</span>
                </li>
              </ul>
            </div>

            {/* Fit tip */}
            <div className="flex items-start gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4">
              <span className="text-xl">💡</span>
              <div className="text-sm">
                <p className="font-semibold text-[#92400e]">Consiglio</p>
                <p className="mt-1 text-[#a16207]">
                  Le nostre maglie hanno una vestibilità regolare. Se preferisci un fit più comodo, ti consigliamo di scegliere una taglia in più.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
