"use client";

import { formateazaDataRo, isoLaDataRo, parseazaDataRoLaIso } from "@/lib/vechime-munca";

function IconCalendar() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

/**
 * Câmp hibrid de dată: tastare rapidă numerică auto-formatată ZZ.LL.AAAA
 * + iconiță discretă de calendar (44×44 px) care deschide selectorul nativ pe mobil și PC
 * fără bug-ul de overflow al lui <input type="date"> pe iOS.
 */
export default function CampData({
  id,
  eticheta,
  valoare,
  invalid,
  onChange,
  actiuneDreapta,
}: {
  id: string;
  eticheta: string;
  valoare: string;
  invalid: boolean;
  onChange: (valoareNoua: string) => void;
  actiuneDreapta?: React.ReactNode;
}) {
  const isoValid = parseazaDataRoLaIso(valoare) ?? "";

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-stone-600">
          {eticheta}
        </label>
        {actiuneDreapta}
      </div>
      <div
        className={`flex min-h-11 min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
          invalid ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
        }`}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="next"
          maxLength={10}
          placeholder="ZZ.LL.AAAA"
          aria-invalid={invalid}
          value={valoare}
          onChange={(e) => onChange(formateazaDataRo(e.target.value))}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 placeholder:text-stone-400 outline-none sm:text-sm"
        />
        <div
          className="relative flex w-11 shrink-0 items-center justify-center overflow-hidden border-l border-stone-200 text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
          title="Alege din calendar"
        >
          <IconCalendar />
          <input
            type="date"
            tabIndex={-1}
            value={isoValid}
            aria-label={`Alege data „${eticheta}” din calendar`}
            onClick={(e) => {
              try {
                (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
              } catch {
                // Unele browsere mobile deschid selectorul nativ automat fără showPicker().
              }
            }}
            onChange={(e) => {
              const ro = isoLaDataRo(e.target.value);
              if (ro) onChange(ro);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
