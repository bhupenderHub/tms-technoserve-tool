"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { siteNavigation } from "@/content/navigation";

type Group = Extract<(typeof siteNavigation)[number], { kind: "group" }>["id"];

export function SiteNavigation() {
  const path = usePathname();
  const [state, setState] = useState<{ path: string; menu: boolean; panel: Group | null }>({ path, menu: false, panel: null });
  const menu = state.path === path && state.menu;
  const panel = state.path === path ? state.panel : null;
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const triggers = useRef<Partial<Record<Group, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (!menu && !panel) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setState({ path, menu: false, panel: null });
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu, panel, path]);

  function close() {
    setState({ path, menu: false, panel: null });
  }

  return (
    <div className="site-navigation" ref={root}
      onBlur={event => {
        if ((panel || menu) && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        if (panel) {
          setState({ path, menu, panel: null });
          triggers.current[panel]?.focus();
          event.stopPropagation();
        } else if (menu) {
          close();
          toggle.current?.focus();
          event.stopPropagation();
        }
      }}>
      <button className="site-menu-toggle" type="button" ref={toggle}
        aria-controls="primary-navigation" aria-expanded={menu}
        onClick={() => setState({ path, menu: !menu, panel: null })}>
        {menu ? "Close menu" : "Menu"} <span aria-hidden="true" />
      </button>
      <nav id="primary-navigation" className="site-nav" aria-label="Main navigation" data-mobile={menu}>
        {siteNavigation.map(item => {
          if (item.kind === "link") return (
            <Link key={item.href} href={item.href} prefetch={false} aria-current={path === item.href ? "page" : undefined} onClick={close}>
              {item.label}
            </Link>
          );
          const expanded = panel === item.id;
          const active = path === item.href || path.startsWith(`${item.href}/`);
          return (
            <div className="site-nav-group" key={item.id}>
              <button type="button" className="site-nav-trigger" data-active={active}
                ref={button => { triggers.current[item.id] = button; }}
                aria-expanded={expanded} aria-controls={`navigation-${item.id}`}
                onClick={() => setState({ path, menu, panel: expanded ? null : item.id })}>
                {item.label} <span aria-hidden="true" />
              </button>
              <div className="site-mega" id={`navigation-${item.id}`} hidden={!expanded} inert={!expanded}>
                <div className="site-mega-intro"><strong>{item.label}</strong><p>{item.description}</p></div>
                <ul>
                  {item.links.map(link => (
                    <li key={link.href}>
                      <Link href={link.href} prefetch={false} onClick={close} aria-current={path === link.href ? "page" : undefined}>
                        <strong>{link.label}</strong>
                        <span>{link.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
        <Link href="/request-quote" prefetch={false} className="site-nav-quote"
          aria-current={path === "/request-quote" ? "page" : undefined} onClick={close}>
          Request a Quote <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </div>
  );
}
