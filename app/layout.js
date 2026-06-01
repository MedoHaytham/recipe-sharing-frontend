import "./globals.css";
import Navbar from "@/components/Navbar";
import Toast from "@/components/Toast";
import LoadingWrapper from "@/components/LoadingWrapper";

export const metadata = {
  title: "Cucinare — Recipe Sharing",
  description: "Discover and share delicious home-cooked recipes from around the world.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream text-ink">
        <LoadingWrapper>
          <Navbar />
          <main>{children}</main>
          <Toast />
        </LoadingWrapper>
      </body>
    </html>
  );
}
