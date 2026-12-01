import "./globals.css";

export const metadata = {
  title: "Law Wing",
  description:
    "Law Wing fosters legal consciousness, political literacy and participative leadership.",
  icons: {
    icon: "/assets/img/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
