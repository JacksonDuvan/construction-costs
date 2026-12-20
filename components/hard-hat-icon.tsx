import type { Person } from "@/lib/expenses";

export function HardHatIcon({ person }: { person: Person }) {
  return (
    <svg className={`hard-hat ${person}`} viewBox="0 0 32 24" aria-hidden="true">
      <path d="M5 17a11 11 0 0 1 22 0z" />
      <path d="M13 6.5V3.5h6v3V12h-6z" />
      <rect x="1.5" y="17" width="29" height="4.5" rx="2.25" />
    </svg>
  );
}
