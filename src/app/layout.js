import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { Toaster } from "sonner";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

export const metadata = {
  title: "VoyageVault — Travel & Expense Tracker",
  description: "Plan trips and track every rupee with clarity and joy.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${jakarta.variable} ${fraunces.variable} font-sans app-bg min-h-screen`}
      >
        <AppProviders>
          {children}
          <Toaster
            theme="dark"
            position="top-center"
            richColors
            closeButton
            toastOptions={{
              className: "font-sans",
              style: {
                background: "rgba(15, 22, 41, 0.95)",
                border: "1px solid rgba(52, 211, 153, 0.2)",
                color: "#fff",
              },
            }}
          />
        </AppProviders>
      </body>
    </html>
  );
}
