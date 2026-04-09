import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Navbar from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "DriveAI | Premium Smart Car Marketplace",
    description: "Buy and sell cars with AI-powered scanning, intelligent price suggestions, and a seamless marketplace experience.",
    keywords: ["cars", "marketplace", "AI", "auto-scan", "price detection", "buy cars", "sell cars"],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={cn(inter.className, "min-h-screen bg-background antialiased")}>
                <div className="relative flex min-h-screen flex-col">
                    <Navbar />
                    <main className="flex-1 pt-24">{children}</main>
                </div>
            </body>
        </html>
    );
}
