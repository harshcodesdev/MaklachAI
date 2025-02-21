import { Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ClientProvider } from "./client-provider"; // We'll create this
import { auth } from "../lib/auth";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata = {
  title: "Maklach AI",
  description: "smart call assistant",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth();
  
  return (
    <html lang="en" className="dark">
      <body 
        className={`${poppins.variable} antialiased`}
      >
        <ClientProvider session={session}>
          {children}
          <Toaster />
        </ClientProvider>
      </body>
    </html>
  );
}