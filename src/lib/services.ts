export const services = [
  {
    id: "corte",
    name: "Corte à tua medida",
    description: "Do clássico ao mais ousado. O teu estilo, feito à medida.",
    duration: "30 MIN",
    durationMinutes: 30,
    price: 300,
    symbol: "✳",
  },
  {
    id: "corte-barba",
    name: "Corte + barba",
    description: "O look completo, com acabamento ao detalhe.",
    duration: "45 MIN",
    durationMinutes: 45,
    price: 500,
    symbol: "✂",
  },
  {
    id: "barba",
    name: "Barba com atitude",
    description: "Contorno limpo e forma certa para o teu rosto.",
    duration: "20 MIN",
    durationMinutes: 20,
    price: 200,
    symbol: "〰",
  },
] as const;

export type ServiceId = (typeof services)[number]["id"];

export function isServiceId(value: unknown): value is ServiceId {
  return services.some((service) => service.id === value);
}
