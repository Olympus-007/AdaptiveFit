import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "AdaptiveFit | Fitness that fits real life", description: "Log movement, set flexible goals, and see your progress with AdaptiveFit." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
