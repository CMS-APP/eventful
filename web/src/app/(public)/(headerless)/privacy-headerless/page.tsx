import type { Metadata } from "next";

import { PrivacyPolicyContent } from "@/features/privacy/components/PrivacyPolicyContent";
import { NO_INDEX } from "@/lib/seo";

import "./page.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Eventful",
  robots: NO_INDEX
};

export default function PrivacyPolicyHeaderless() {
  return (
    <div className="privacy-headerless-page">
      <main className="privacy-headerless-main">
        <PrivacyPolicyContent />
      </main>
    </div>
  );
}
