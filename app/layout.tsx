import "./globals.css";
import Nav from "@/components/Nav";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
export const metadata = { title: "FootyUV — football, uncensored", description: "The football culture dashboard. Live scores, leagues, teams, players and news." };
export const viewport = { themeColor: "#08080a" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap" />
  </head><body><Nav />{children}<Footer /><BottomNav /></body></html>;
}
