"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import type { IndustrySlug, ServiceKind } from "@/content/routes";
import {
  allowedPath, analyticsEndpoint, claimLead, getAttribution, industryCategory,
  linkEvent, serviceCategory, type EventName,
} from "./attribution";
import { confirmedReference, enquiryTrackingEvent } from "./submission-signal";
import styles from "./analytics-preference.module.css";

const prefix = "tms.analytics.";
const preferenceKey = `${prefix}preference`;
const sessionKey = `${prefix}session`;
type EnquirySignal = {
  status: number;
  reference?: string;
  service: ServiceKind;
  industry?: IndustrySlug;
};

function setUpTracking(campaigns: readonly string[], articles: readonly string[]) {
  const stored = sessionStorage.getItem(sessionKey);
  const session = stored ? JSON.parse(stored) as {
    clientId: string; sessionId: number; attribution: ReturnType<typeof getAttribution>;
  } : {
    clientId: crypto.getRandomValues(new Uint32Array(2)).join("."),
    sessionId: Math.floor(Date.now() / 1000),
    attribution: getAttribution(new URL(location.href), document.referrer, campaigns, articles),
  };
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
  const formsStarted = new WeakSet<HTMLFormElement>();
  let enabled = true;

  function track(name: EventName, service?: ServiceKind, industry?: IndustrySlug) {
    const path = location.pathname;
    if (!enabled || !allowedPath(path, articles)) return;
    const params = {
      ...session.attribution, session_id: session.sessionId, page_path: path, service_category: service, industry_category: industry,
    };
    void fetch(analyticsEndpoint, {
      method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
      referrerPolicy: "no-referrer", body: JSON.stringify({ client_id: session.clientId, name, params }),
    }).catch(() => {});
  }

  function click(event: MouseEvent) {
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (!anchor) return;
    const action = linkEvent(new URL(anchor.href), location.origin, anchor.dataset.acquisition);
    if (action) track(action.name, action.service, action.industry);
  }

  function start(event: Event) {
    const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>("form.quote-form") : null;
    if (!form || formsStarted.has(form)) return;
    const service = form.querySelector<HTMLSelectElement>("select[name=service]");
    formsStarted.add(form);
    track("quote_form_start", serviceCategory(service?.value), industryCategory(form.dataset.industry));
  }

  async function submission(event: Event) {
    const { status, reference, service, industry } = (event as CustomEvent<EnquirySignal>).detail;
    const category = serviceCategory(service);
    const application = industryCategory(industry);
    if (!confirmedReference(status, reference)) {
      track("enquiry_submission_error", category, application);
      return;
    }
    // The repeat-submission check stays in this tab. The reference and digest are excluded from GA4.
    try {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(reference));
      const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      if (enabled && claimLead(key, sessionStorage)) track("generate_lead", category, application);
    } catch {
      // Analytics is optional, including when browser storage is unavailable.
    }
  }

  document.addEventListener("click", click, true);
  document.addEventListener("input", start, true);
  document.addEventListener("change", start, true);
  window.addEventListener(enquiryTrackingEvent, submission);
  return () => {
    enabled = false;
    document.removeEventListener("click", click, true);
    document.removeEventListener("input", start, true);
    document.removeEventListener("change", start, true);
    window.removeEventListener(enquiryTrackingEvent, submission);
  };
}

const preferenceEvent = "tms:analytics-preference";

function subscribe(onChange: () => void) {
  window.addEventListener(preferenceEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(preferenceEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getPreference() {
  try {
    return localStorage.getItem(preferenceKey) === "on";
  } catch {
    return false;
  }
}

function clearSession() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(prefix)) sessionStorage.removeItem(key);
  }
}

export function AnalyticsPreference({ campaigns, articles }: { campaigns: readonly string[]; articles: readonly string[] }) {
  const enabled = useSyncExternalStore(subscribe, getPreference, () => false);
  const description = useId();

  useEffect(() => {
    try {
      if (enabled) return setUpTracking(campaigns, articles);
      if (localStorage.getItem(preferenceKey) === "off") clearSession();
    } catch {
      // Disabled storage should leave the page usable.
    }
  }, [articles, campaigns, enabled]);

  function toggle() {
    const next = !enabled;
    try {
      localStorage.setItem(preferenceKey, next ? "on" : "off");
      window.dispatchEvent(new Event(preferenceEvent));
    } catch {
      // Preserve the previous choice if storage is unavailable.
    }
  }

  return <div className={styles.preference}>
    <button type="button" aria-pressed={enabled} aria-describedby={description} onClick={toggle}>Optional analytics</button>
    <p id={description}>Off by default. If enabled, Google Analytics receives page and interaction categories. Enquiry details stay with TMS.</p>
  </div>;
}
