import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { BottomNavbar } from "@/components/layout/BottomNavbar";
import { ServiceWorkerRegistration } from "@/components/layout/ServiceWorkerRegistration";
import { Sidebar } from "@/components/layout/Sidebar";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { Sparkles } from "@/components/layout/Sparkles";
import { splashSeenKey } from "@/lib/splash";

import "./globals.css";

// Uma fonte só, para títulos e texto: a hierarquia vem do tamanho, do peso e do espaçamento.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Ergo", template: "%s · Ergo" },
  description: "Treino de raciocínio lógico com questões cronometradas e revisão espaçada.",
  applicationName: "Ergo",
  icons: {
    icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/appleTouchIcon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "Ergo",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#121116",
  colorScheme: "dark",
  viewportFit: "cover",
  // Zoom com pinça liberado, por acessibilidade (sem maximumScale nem userScalable).
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // O script da tela de abertura altera o <html> antes da hidratação.
    <html lang="pt-BR" className={jakarta.variable} suppressHydrationWarning>
      <body>
        {/* Esconde a tela de abertura já vista antes da primeira pintura. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("${splashSeenKey}"))document.documentElement.dataset.splashSeen="1"}catch(e){}`,
          }}
        />

        <Sparkles />

        {/* Obrigatório com cacheComponents: as barras usam usePathname. */}
        <Suspense fallback={null}>
          <BottomNavbar />
          <Sidebar />
        </Suspense>
        <div className="app-content">{children}</div>

        <SplashScreen />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
