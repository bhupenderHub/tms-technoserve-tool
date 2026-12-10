import Link from "next/link";
import "@/components/home/quotation-form.css";

export function EnquiryIntakePaused() {
  return (
    <div className="quote-intake-paused">
      <p>Online enquiries are currently paused.</p>
      <Link href="/contact" prefetch={false}>View workshop and contact details</Link>
    </div>
  );
}
