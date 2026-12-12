import type { Metadata } from "next";

import { PrivacyPolicyContent } from "@/features/privacy/components/PrivacyPolicyContent";

export const metadata: Metadata = {
  title: "Privacy Policy | Eventful",
  description:
    "How Eventful collects, uses and protects your personal data across the Eventful app and website."
};

export default function PrivacyPolicy() {
  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <PrivacyPolicyContent />
    </main>
  );
}
