import "./globals.css";
import Navbar from "@/components/Navbar";
import Toast from "@/components/Toast";
import LoadingWrapper from "@/components/LoadingWrapper";

export const metadata = {
  title: "Cucinare — Recipe Sharing",
  description: "Discover and share delicious home-cooked recipes from around the world.",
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
