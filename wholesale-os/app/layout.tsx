import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Toaster } from 'sonner';
export const metadata = { title: 'Wholesale OS — оптовая одежда', description: 'Каталог одежды и управление оптовым бизнесом' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ru"><body><StoreProvider>{children}<Toaster position="top-right" richColors /></StoreProvider></body></html>; }
