import "./globals.css";
import { DM_Sans } from "next/font/google";
import StoreProvider from "../store/StoreProvider";

const dmSans = DM_Sans({ subsets: ["latin"] });

export const metadata = {
  title: "Blogging Platform",
  description: "Full-stack blogging platform with Next.js and Node.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
