import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Charles Barber Studio — O teu estilo, as tuas regras",
  description:
    "Marca o teu próximo corte com Charles Barber Studio. Escolhe o serviço, o dia e a hora — e vem com boa energia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}
