# TMS Technoserve Tool — repository instructions

Read docs/BUSINESS.md, docs/DESIGN.md and docs/ROADMAP.md before implementing any task. Work only on the requested milestone; preserve approved design and existing working behavior. Do not deploy or push without explicit approval.

## Engineering
- Next.js App Router, TypeScript, Tailwind CSS and custom CSS. Prefer Server Components; isolate interactive client components. Motion for light animation; SVG first for engineering diagrams. Defer WebGL, Express and admin until justified.
- Keep content separate from layout in typed content files. Reuse components, avoid premature abstraction, avoid unnecessary libraries. Use semantic HTML, keyboard navigation, visible focus, reduced motion, responsive images and explicit image dimensions. Do not hide essential content behind JS or animations.
- Use package manager already present; if new, use npm. Check compatibility of installed dependencies. Keep secrets out of source control; provide .env.example without values. Never send customer drawings to public URLs or analytics.
- Build one milestone at a time. Run lint, typecheck, build and relevant tests; report actual results and any blocked checks. Use browser screenshots at 1440, 768 and 390 px when browser tooling is available. Never claim screenshots/test results without actually running them.
- Do not invent clients, testimonials, certifications, tolerances, project results, contact details or capacity. Clearly label conceptual illustrations, and never portray reference photos as actual TMS assets. Hide unverified content on production pages.
- Keep forms honest: demo mode must explicitly say no submission occurs; production success only after durable save. No fake contact links. No secret or PII in logs.
- Keep enquiry data in the private PostgreSQL schema. Run migrations explicitly against the intended environment and fault-injection tests only against the isolated test database. Keep live notification delivery disabled in tests.
- Maintain docs/ROADMAP.md milestone status and list changes, validation, assumptions, blockers, and local preview command at the end of each task. Stop for owner review.
