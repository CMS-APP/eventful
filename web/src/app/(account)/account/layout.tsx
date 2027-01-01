import type { Metadata } from "next";

import { AccountAuthGuard } from "@/components/AccountAuthGuard";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Eventful | Account",
  robots: NO_INDEX
};

export default function HomeLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <AccountAuthGuard>{children}</AccountAuthGuard>;
}
