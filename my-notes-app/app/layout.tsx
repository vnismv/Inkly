import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Inkly",
  description: "Notes that think with you",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0A0A0A] text-[#FAFAFA]">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#141414",
              color: "#FAFAFA",
              border: "1px solid #1F1F1F",
            },
            success: {
              iconTheme: {
                primary: "#10B981",
                secondary: "#FAFAFA",
              },
            },
            error: {
              iconTheme: {
                primary: "#EF4444",
                secondary: "#FAFAFA",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
