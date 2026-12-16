import { Suspense } from "react";
import { InquiryHub } from "@/components/InquiryHub";

export default function HubPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#575652]">
          Loading Technical Inquiry Hub...
        </div>
      }
    >
      <InquiryHub />
    </Suspense>
  );
}
