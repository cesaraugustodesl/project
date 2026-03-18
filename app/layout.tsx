import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/lib/auth/context';
import { Footer } from '@/components/shared/footer';
import { MobileNav } from '@/components/shared/mobile-nav';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://ingressoseguro.app'),
  title: {
    default: 'IngressoSeguro - Compre e venda ingressos com garantia',
    template: '%s | IngressoSeguro',
  },
  description: 'Marketplace seguro para revenda de ingressos com transferencia oficial via Ingresse e pagamento protegido em escrow.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'IngressoSeguro',
    description: 'Marketplace seguro para revenda de ingressos com transferencia oficial via Ingresse e pagamento protegido em escrow.',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <AuthProvider>
          <div className="min-h-screen pb-16 lg:pb-0">
            <div className="flex min-h-screen flex-col">
              <div className="flex-1">{children}</div>
              <Footer />
            </div>
          </div>
          <MobileNav />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
