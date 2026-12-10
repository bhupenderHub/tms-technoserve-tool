# V0.9 accessibility review

## Coverage

Axe reported zero violations in the scanned states at 1440, 768 and 390 px using the available WCAG 2.0 A/AA, 2.1 AA and 2.2 AA rule tags.

- Chromium evaluated the 16 public routes at widths from 320 to 1920 px and at 844 × 390 in landscape. The viewport sweep detected zero horizontal overflow or uncaught page errors. It checked visible form and disclosure controls against a 24 CSS px height screen.
- Keyboard checks covered skip links, disclosure order, Escape and focus restoration, active links, mobile menu states, native disclosures, and quotation validation and feedback. Forms retain field labels and communicate errors through active feedback regions.
- The 2D diagram exposes component controls and descriptions. The lab exposes camera and assembly controls by label. The native assembly slider responds to keyboard steps. The 390 px and reduced-motion variants retain the static explanation.
- Tests verified the pointer light, motion preference changes, natural scrolling and the static manufacturing chapter on narrow displays. Public pages remain readable with JavaScript disabled. Route recovery uses a heading and an announced message.
- The visual review checked hierarchy, meaningful alt text, contrast reported by axe, visible focus and touch controls. Decorative layers are hidden from the accessibility tree or carry empty alt where the figure has a meaningful label.

## Limits

This is an implementation review and automated browser audit. Full WCAG 2.2 AA conformance, assistive-technology walkthroughs, high-contrast OS modes and real Safari/Firefox touch behaviour require additional device coverage. Browser downloads for Firefox and WebKit were denied by the Cloud network. [QA results](QA-REPORT.md)
