import { site } from "./site.ts";

function httpsLink(value?: string) {
  if (!value || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
}

function phoneInfo(value?: string) {
  const label = value?.trim();
  const digits = label?.replace(/\D/g, "");
  if (!label || !digits || !/^\+?[\d() -]+$/.test(label) || digits.length < 7 || digits.length > 15) return;
  return { label, href: `tel:${label.replace(/[^+\d]/g, "")}` };
}

export function businessInformation(env = process.env) {
  const postalCode = env.TMS_POSTAL_CODE?.trim();
  const street = env.TMS_STREET_ADDRESS?.trim();
  const address = street && postalCode && /^[1-9]\d{5}$/.test(postalCode)
    ? { street, postalCode, locality: "Delhi", region: "Delhi", country: "IN" }
    : undefined;
  const lat = Number(env.TMS_MAP_LATITUDE);
  const lng = Number(env.TMS_MAP_LONGITUDE);
  const geo = address && env.TMS_MAP_LATITUDE?.trim() && env.TMS_MAP_LONGITUDE?.trim()
    && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
    ? { latitude: lat, longitude: lng } : undefined;
  const email = env.TMS_PUBLIC_EMAIL?.trim();
  const whatsapp = env.TMS_PUBLIC_WHATSAPP?.trim();
  const profiles = [...new Set((env.TMS_SOCIAL_URLS ?? "").split(",")
    .map(value => httpsLink(value.trim())).filter((value): value is string => Boolean(value)))].slice(0, 8);
  return {
    name: site.name,
    registeredName: env.TMS_REGISTERED_NAME?.trim() || undefined,
    address,
    addressLabel: address ? `${address.street}, ${site.neighbourhood.replace(", India", "")} ${address.postalCode}, India` : site.neighbourhood,
    phone: phoneInfo(env.TMS_PUBLIC_PHONE),
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
    whatsappHref: whatsapp && /^\+?[1-9]\d{6,14}$/.test(whatsapp) ? `https://wa.me/${whatsapp.replace("+", "")}` : undefined,
    hours: env.TMS_BUSINESS_HOURS?.trim() || undefined,
    profileHref: httpsLink(env.TMS_GOOGLE_BUSINESS_URL?.trim()),
    mapHref: httpsLink(env.TMS_PUBLIC_MAP_URL?.trim())
      ?? (geo ? `https://www.google.com/maps/search/?api=1&query=${geo.latitude}%2C${geo.longitude}` : undefined),
    geo,
    serviceAreas: [...new Set((env.TMS_SERVICE_AREAS ?? "").split(",").map(name => name.trim()).filter(Boolean))].slice(0, 12),
    profiles,
  };
}
