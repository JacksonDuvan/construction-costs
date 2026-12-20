import type { Category, Expense, Person } from "./expenses";

// Transcribed from the paper notebook. Loaded only once, when the database is created.
const YEAR = 2026;

type Row = [description: string, amount: number, day: number, month: number];

const notebook: Record<Person, Record<Category, Row[]>> = {
  duvan: {
    materials: [
      ["Escombro", 160_000, 26, 9],
      ["Epoxi pegante", 80_000, 28, 9],
      ["Depósito material", 3_000_000, 29, 9],
      ["Parales", 70_000, 15, 9],
      ["Parales", 150_000, 3, 10],
      ["Baldosín y pegante", 12_450_000, 15, 10],
      ["Chapa puerta", 140_000, 17, 10],
      ["Recibo de nomenclatura", 26_000, 10, 11],
      ["Material", 45_000, 13, 11],
      ["Ventanas", 400_000, 25, 11],
      ["Tornillos", 10_000, 26, 11],
      ["Material", 200_000, 26, 11],
      ["Cemento", 35_000, 27, 11],
      ["Cemento y arena", 510_000, 27, 11],
      ["Mangueras", 50_000, 2, 12],
      ["Material luz", 93_000, 4, 12],
      ["Material luz cortinas", 223_000, 5, 12],
    ],
    builder: [
      ["Pago maestro", 100_000, 14, 9],
      ["Pago maestro", 1_300_000, 26, 9],
      ["Pago maestro", 1_200_000, 2, 10],
      ["Pago maestro", 1_300_000, 10, 10],
      ["Pago maestro", 1_700_000, 24, 10],
      ["Pago maestro", 1_600_000, 7, 11],
      ["Pago maestro", 1_600_000, 13, 11],
      ["Pago maestro", 1_500_000, 27, 11],
      ["Pago maestro", 1_600_000, 4, 12],
      ["Pago maestro", 100_000, 18, 12],
    ],
    electrician: [
      ["Maestro luz", 1_000_000, 13, 11],
      ["Maestro luz", 700_000, 4, 12],
    ],
  },
  jhon: {
    materials: [
      ["Material", 3_000_000, 16, 9],
      ["Viga", 280_000, 19, 9],
      ["Listones", 230_000, 28, 9],
      ["Escombro", 100_000, 29, 9],
      ["Material", 2_000_000, 10, 10],
      ["Material", 2_000_000, 13, 10],
      ["Material luz", 190_000, 14, 10],
      ["Material", 100_000, 17, 10],
      ["Ornamentación", 1_000_000, 17, 10],
      ["Materiales", 980_000, 23, 10],
      ["Escombro", 140_000, 23, 10],
      ["Eléctrico", 300_000, 28, 10],
      ["Material", 900_000, 30, 10],
      ["Perfiles", 140_000, 30, 10],
      ["Tejas", 799_000, 3, 11],
      ["Materiales", 114_000, 3, 11],
      ["Tejas", 53_000, 3, 11],
      ["Cable luz", 610_000, 16, 10],
      ["Estuco", 571_000, 4, 10],
      ["Parales", 178_000, 5, 10],
      ["Montaje de gas", 500_000, 6, 10],
      ["Lámparas de luz", 48_000, 9, 11],
      ["Pago gas", 600_000, 9, 11],
      ["Materiales", 14_000, 10, 11],
      ["Cable luz", 271_000, 12, 11],
      ["Estufas", 892_000, 12, 11],
      ["Estuco", 86_700, 18, 11],
      ["Material luz y puertas", 2_700_000, 23, 11],
      ["Lavadero y lavaplatos", 760_000, 24, 11],
      ["Pintura y techo", 803_000, 25, 11],
      ["Chazos tejas", 780_000, 30, 11],
      ["Boquilla negra", 16_900, 2, 12],
      ["Ornamentación", 1_690_000, 2, 12],
      ["Cable llaves", 150_000, 9, 12],
      ["Gas", 250_000, 16, 12],
      ["Vidrios", 500_000, 12, 12],
    ],
    builder: [
      ["Pago maestro", 1_100_000, 19, 9],
      ["Pago maestro", 800_000, 17, 10],
      ["Pago maestro", 1_200_000, 31, 10],
      ["Pago maestro", 1_400_000, 21, 11],
      ["Pago maestro", 700_000, 12, 12],
      ["Pago maestro", 700_000, 18, 12],
    ],
    electrician: [
      ["Maestro luz", 1_000_000, 15, 10],
      ["Maestro luz", 700_000, 17, 10],
      ["Maestro luz", 300_000, 24, 10],
      ["Maestro luz", 1_000_000, 31, 10],
      ["Maestro luz", 300_000, 7, 11],
      ["Maestro luz", 300_000, 18, 12],
    ],
  },
};

const pad = (n: number) => String(n).padStart(2, "0");

export const seedExpenses: Expense[] = Object.entries(notebook).flatMap(
  ([person, byCategory]) =>
    Object.entries(byCategory).flatMap(([category, rows]) =>
      rows.map(([description, amount, day, month], index) => ({
        id: `${person}-${category}-${index + 1}`,
        person: person as Person,
        category: category as Category,
        description,
        amount,
        date: `${YEAR}-${pad(month)}-${pad(day)}`,
      })),
    ),
);
