import "server-only";

export function contactDetails() {
  const phone = process.env.TMS_PUBLIC_PHONE?.trim();
  const email = process.env.TMS_PUBLIC_EMAIL?.trim();
  const link = process.env.TMS_PUBLIC_MAP_URL?.trim();
  const map = link && URL.canParse(link) ? new URL(link) : null;
  const phoneDigits = phone?.replace(/\D/g, "") ?? "";
  return {
    phone: phone && /^\+?[\d() -]+$/.test(phone) && phoneDigits.length >= 7 && phoneDigits.length <= 15
      ? { label: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` }
      : undefined,
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
    hours: process.env.TMS_BUSINESS_HOURS?.trim(),
    mapHref: map?.protocol === "https:" && !map.username && !map.password ? map.href : undefined,
  };
}
