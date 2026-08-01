import { Montserrat } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { DashboardFooter } from '@/components/DashboardFooter';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['400', '500', '600', '700', '800'],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#fdb527',
          colorBackground: '#ffffff',
          fontFamily: 'var(--font-montserrat)',
          borderRadius: '0.75rem',
        },
        elements: {
          card: 'shadow-2xl border border-gray-100',
          headerTitle: 'text-[#0f172a] font-bold',
          headerSubtitle: 'text-slate-500',
          formFieldLabel: 'text-slate-700 font-medium',
          formFieldInput: 'text-[#0f172a] focus:ring-2 focus:ring-[#fdb527] focus:border-[#fdb527]',
          formButtonPrimary: 'bg-[#fdb527] hover:bg-[#e6a820] text-[#0f172a] font-bold transition-colors',
          footerActionText: 'text-slate-600',
          footerActionLink: 'text-[#0f172a] hover:text-[#fdb527] font-semibold transition-colors',
          userButtonPopoverCard: 'shadow-xl border border-gray-200',
          userPreviewMainIdentifier: 'text-[#0f172a] font-semibold',
          userPreviewSecondaryIdentifier: 'text-slate-500',
        }
      }}
    >
      <html lang="es" className={montserrat.variable}>
        {/* Agregamos flexbox para asegurar que el footer baje automáticamente */}
        <body className="antialiased bg-slate-50 text-slate-800 flex flex-col min-h-screen">
          
          {/* Envolvemos a los children en un main que ocupa todo el espacio sobrante */}
          <main className="flex-grow">
            {children}
          </main>

          {/* El Footer se coloca de forma correcta y segura dentro del body */}
          <DashboardFooter />
          
        </body>
      </html>
    </ClerkProvider>
  );
}