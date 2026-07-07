import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'LearnWithMe — PDF to Quiz',
  description: 'Upload a PDF, generate a quiz, test yourself.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
