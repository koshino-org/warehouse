// src/app/[locale]/layout.tsx
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Providers } from '@/components/providers';
import { Toaster } from 'sonner';
import { routing } from '@/i18n/routing';
import './globals.css';

const vazirmatn = localFont({
  src: '../../fonts/Vazirmatn-Regular.woff2',
  variable: '--font-vazirmatn',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'کوشینو | مدیریت انبار',
    template: '%s | کوشینو',
  },
  description: 'سیستم مدیریت انبار ابری برای کسب‌وکارها',
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

function getDir(locale: string): 'rtl' | 'ltr' {
  return locale === 'ar' || locale === 'fa' ? 'rtl' : 'ltr';
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // فعال‌سازی رندر استاتیک
  setRequestLocale(locale);

  // ✅ بارگذاری پیام‌ها به‌صورت صریح برای prerender
  const messages = await getMessages();

  return (
    <html lang={locale} dir={getDir(locale)} suppressHydrationWarning>
      <body
        className={`${vazirmatn.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <NextIntlClientProvider messages={messages}>
          <Providers>
            {children}
            <Toaster position="top-center" richColors />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}