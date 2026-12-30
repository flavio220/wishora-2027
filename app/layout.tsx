import type { Metadata } from "next";
import "./globals.css";
import "./refinements.css";

export const metadata: Metadata = {
  title: "Wishora 2027 — Chaque vœu mérite une expérience extraordinaire",
  description: "Créez des vœux personnalisés, surprenants et mémorables avec Wishora.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
