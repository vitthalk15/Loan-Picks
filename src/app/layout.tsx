
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Link from 'next/link';
import { Wallet } from 'lucide-react';
import { Toaster } from "@/components/ui/sonner";
import { GlobalChat } from "@/components/global-chat";
import { ThemeProvider } from "next-themes";
import { ThemeToggle } from "@/components/theme-toggle";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Loan Picks ",
  description: "Find your perfect loan match",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("min-h-screen bg-background font-sans antialiased relative", inter.variable)}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <header className="sticky top-0 z-30 w-full border-b-2 border-primary/20 glass shadow-lg backdrop-blur-xl bg-background/95">
              <div className="container flex h-16 items-center gap-6 px-4">
                  <Link href="/" className="flex items-center gap-3 font-bold text-xl tracking-tight transition-all hover:scale-105 group">
                      <div className="bg-gradient-to-br from-primary to-purple-600 p-2.5 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow">
                          <Wallet className="h-6 w-6 text-white" />
                      </div>
                      <span className="bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                          LoanPicks
                      </span>
                  </Link>
                  <nav className="flex items-center gap-2 text-sm font-semibold ml-auto">
                      <Link 
                          href="/dashboard" 
                          className="transition-all hover:text-primary text-muted-foreground hover:bg-primary/10 px-4 py-2 rounded-lg hover:shadow-md"
                      >
                          Dashboard
                      </Link>
                      <Link 
                          href="/products" 
                          className="transition-all hover:text-primary text-muted-foreground hover:bg-primary/10 px-4 py-2 rounded-lg hover:shadow-md"
                      >
                          All Products
                      </Link>
                      <ThemeToggle />
                  </nav>
              </div>
          </header>
        <main className="container py-10 px-4 min-h-[calc(100vh-8rem)]">
          {children}
        </main>
        <footer className="border-t-2 border-border/50 bg-gradient-to-br from-muted/50 to-muted/30 py-8 mt-12">
            <div className="container flex flex-col items-center justify-center gap-4 text-center md:gap-2 md:px-4">
                <div className="flex items-center gap-2 mb-2">
                    <div className="bg-gradient-to-br from-primary to-purple-600 p-2 rounded-lg">
                        <Wallet className="h-5 w-5 text-white" />
                    </div>
                    <span className="font-bold text-lg bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                        LoanPicks
                    </span>
                </div>
                <p className="text-sm text-muted-foreground">
                    &copy; 2025 LoanPicks. All rights reserved. Finds the best loans for you.
                </p>
            </div>
        </footer>
          <GlobalChat />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
