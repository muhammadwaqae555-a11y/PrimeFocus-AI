import type { Metadata, Viewport } from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { ServiceWorkerRegistration } from '@/components/pwa/ServiceWorkerRegistration';

export const metadata: Metadata = {
  title: 'PrimeFocus AI | Focus Smarter. Achieve Faster.',
  description: 'Enterprise-grade SaaS productivity platform powered by AI.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PrimeFocus AI',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/icon-512.png" />
        <link rel="manifest" href="/manifest.json" />
        
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
        
        <script dangerouslySetInnerHTML={{ __html: `
          window.deferredPrompt = null;
          window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            window.deferredPrompt = e;
            window.dispatchEvent(new CustomEvent('pwa-installable'));
          });
          window.addEventListener('appinstalled', () => {
            window.deferredPrompt = null;
            window.dispatchEvent(new CustomEvent('pwa-installed'));
          });
        `}} />
      </head>
      <body className="antialiased bg-background text-foreground overflow-x-hidden font-body">
        <LanguageProvider>
          <FirebaseClientProvider>
            <ThemeProvider>
              <ServiceWorkerRegistration />
              {children}
            </ThemeProvider>
          </FirebaseClientProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}