import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Algerian Public HRM",
  description:
    "Unified public administration platform for employee management, attendance, leave, payroll, and official documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
