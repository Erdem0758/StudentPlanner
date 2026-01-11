import type { Metadata } from "next";
// import "./globals.css"; // Already imported, but let's make sure
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Planner",
  description: "Stay organized, achieve more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
