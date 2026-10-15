import type { Metadata } from "next";
import { Saira } from "next/font/google";
import s from "@/components/admin/admin.module.css";

// Account pages (choose or reset a password) for both the panel and the member portal.
const saira = Saira({
  variable: "--font-admin",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Tu cuenta", template: "%s · La Otra Vertiente" },
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin-root className={`${saira.variable} ${s.root}`}>
      {children}
    </div>
  );
}
