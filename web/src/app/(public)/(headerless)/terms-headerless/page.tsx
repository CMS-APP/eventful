import type { Metadata } from "next";

import { TermsOfServiceContent } from "@/features/terms/components/TermsOfServiceContent";
import { NO_INDEX } from "@/lib/seo";

import "./page.css";

export const metadata: Metadata = {
  title: "Terms of Service | Eventful",
  robots: NO_INDEX
};

export default function TermsOfServiceHeaderless() {
  return (
    <div className="terms-headerless-page">
      <main className="terms-headerless-main">
        <TermsOfServiceContent />
      </main>
    </div>
  );
}
