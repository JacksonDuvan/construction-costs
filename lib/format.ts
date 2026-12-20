const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const monthName = (date: string) => MONTHS[Number(date.slice(5, 7)) - 1];

/** 1234567 -> "1.234.567" */
export const formatThousands = (value: number) =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const formatPesos = (value: number) => `$${formatThousands(value)}`;

/** "2026-12-05" -> "5 dic" */
export const formatShortDate = (date: string) =>
  `${Number(date.slice(8))} ${monthName(date).slice(0, 3)}`;

/** "2026-12" -> "diciembre 2026" */
export const formatMonth = (month: string) =>
  `${monthName(month)} ${month.slice(0, 4)}`;

export const onlyDigits = (text: string) => text.replace(/\D/g, "");
