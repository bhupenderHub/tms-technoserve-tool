const namespace = "tms.enquiry.pending.";
const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

async function saltedDigest(key: string, body: string) {
  const bytes = new TextEncoder().encode(`${key}\n${body}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, "0")).join("");
}

export async function pendingEnquiryKey(scope: string, body: string) {
  const nextKey = crypto.randomUUID();
  try {
    const stored = sessionStorage.getItem(namespace + scope);
    if (stored) {
      const { key, digest } = JSON.parse(stored) as { key?: string; digest?: string };
      if (key && keyPattern.test(key) && digest === await saltedDigest(key, body)) return key;
    }
    sessionStorage.setItem(namespace + scope, JSON.stringify({ key: nextKey, digest: await saltedDigest(nextKey, body) }));
  } catch {
    // The in-memory retry path still works if browser storage is unavailable.
  }
  return nextKey;
}

export function clearPendingAttempt(scope: string, key: string) {
  try {
    const stored = sessionStorage.getItem(namespace + scope);
    if (stored && (JSON.parse(stored) as { key?: string }).key === key) sessionStorage.removeItem(namespace + scope);
  } catch {
    // A browser storage error must never hide a saved enquiry.
  }
}
