export const zone = "America/Chicago";
export const dentists = [
  { id: "ivy", name: "Dr. Ivy Reed" },
  { id: "ellis", name: "Dr. Ellis May" },
];
export const guests = ["robin@example.com", "sky@example.com"];
export type Choice = { service: string; dentist: string; email: string };
export type Slot = { start: string; time: string; date: string; day: string };
export type Visit = Choice & Slot & { id: string; message: string };
export const dentistName = (id: string) =>
  dentists.find((d) => d.id === id)?.name;
