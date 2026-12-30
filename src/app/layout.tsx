import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer";
import ContactFormModal from "@/components/contact-form-modal";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

export const metadata: Metadata = {
  metadataBase: new URL("https://expert-portfolio.vercel.app"),
  title: {
    default: "Sumit Kumar | Front-End Developer",
    template: "%s | Sumit Kumar",
  },
  description:
    "Portfolio of Sumit Kumar, a front-end developer building modern, responsive, and user-focused web experiences with React, Next.js, and Tailwind CSS.",
  keywords: [
    "Sumit Kumar",
    "Sumit262601",
    "Front-end developer",
    "React developer",
    "Next.js developer",
    "JavaScript",
    "TypeScript",
    "Tailwind CSS",
    "Web developer",
  ],
  authors: [
    {
      name: "Sumit Kumar",
      url: "https://expert-portfolio.vercel.app",
    },
  ],
  creator: "Sumit Kumar",
  publisher: "Sumit Kumar",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Sumit Kumar | Front-End Developer",
    description:
      "Modern, responsive web projects and technical work by Sumit Kumar.",
    url: "https://expert-portfolio.vercel.app/",
    siteName: "Sumit Kumar Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/preview.png",
        width: 1200,
        height: 630,
        alt: "Sumit Kumar portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sumit Kumar | Front-End Developer",
    description:
      "Modern, responsive web projects and technical work by Sumit Kumar.",
    images: ["/preview.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={cn(
          "font-sans antialiased relative",
          inter.className,
          sora.variable
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          {children} {/* Main Page Content */}
          <Footer />
          <ContactFormModal />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
