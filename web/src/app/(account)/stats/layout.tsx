import type { Metadata } from "next";

import { AccountAuthGuard } from "@/components/AccountAuthGuard";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Eventful | Stats",
  robots: NO_INDEX
};

export default function StatsLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <AccountAuthGuard>{children}</AccountAuthGuard>;
}
