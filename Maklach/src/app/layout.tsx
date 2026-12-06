import "./globals.css";
import { Toaster } from "sonner";
import { ClientProvider } from "./client-provider"; // We'll create this
import { auth } from "../lib/auth";

export const metadata = {
  title: "Maklach AI | Voice assistant workspace",
  description: "Create AI voice assistants with document knowledge, manage contacts, and connect browser and Twilio calls.",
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
        className="font-sans antialiased"
      >
        <ClientProvider session={session}>
          {children}
          <Toaster />
        </ClientProvider>
      </body>
    </html>
  );
}