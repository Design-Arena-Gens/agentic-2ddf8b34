export const metadata = {
  title: "Iqra ? AI Call Assistant",
  description: "Emotionally intelligent bilingual call-handling assistant"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial',
        background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)',
        color: '#e5e7eb',
        minHeight: '100dvh'
      }}>
        <div style={{maxWidth: 900, margin: '0 auto', padding: '2rem'}}>
          {children}
        </div>
      </body>
    </html>
  );
}
