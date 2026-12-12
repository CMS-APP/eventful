import type { Metadata } from "next";

import { TermsOfServiceContent } from "@/features/terms/components/TermsOfServiceContent";

export const metadata: Metadata = {
  title: "Terms of Service | Eventful",
  description:
    "The terms that apply when you use the Eventful event planning app and website."
};

export default function TermsOfService() {
  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <TermsOfServiceContent />
    </main>
  );
}
