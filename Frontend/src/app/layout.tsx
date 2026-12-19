import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RecipeVision · Cook from a photo", template: "%s · RecipeVision" },
  description:
    "Turn a photo of a dish into recipes with ingredients and step-by-step instructions.",
  referrer: "no-referrer",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
