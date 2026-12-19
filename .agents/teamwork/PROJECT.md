# Project: Vision Core Consulting Website Rebuild (trainingcenternepal.com Visual Architecture)

## Architecture
The application is a standalone, zero-bloat, high-performance Single Page Application (SPA) built with **Vite 7**, **React 19**, **TypeScript 5.9**, **Tailwind CSS 3.4**, and **Lucide React**. It reproduces the modern visual design language of `trainingcenternepal.com` while maintaining Vision Core Consulting's authentic corporate identity, full copy, data structures, and 9 routes.

### Component & Data Architecture
- **Layout Shell**:
  - `TopUtilityBar`: Kathmandu/Pokhara location badge, contact phone & email links, social links.
  - `StickyHeader`: Glassmorphic navigation with scroll-compressed blur transition (`scrollY > 50`), squircle emblem branding (`logo-icon.png` / `logo-icon-white.png`), route indicator underlines, and mobile drawer toggle.
  - `MobileDrawer`: Slide-over sheet for mobile/tablet viewports (< 1024px) with route navigation and primary CTA.
  - `Footer`: Multi-column dark footer with upper consultation enquiry ribbon, 4-column structured catalog (Brand, Explore, Services, Contact), tabular copyright bar, and smooth back-to-top button.
- **Hero & Visual Core**:
  - `AuroraHero`: Deep midnight navy canvas (`#060f24`) with animated CSS aurora radial mesh glows (`auroraDrift`), technical grid overlay (`.home-grid-lines`), two-tone gradient headline, CTA buttons with hover shine sweeps (`.home-btn-shine`), and a 3D perspective floating showcase card with anchor pills.
  - `StatOverlap`: Negative margin (`-mt-14` to `-mt-20`) metric cards with gradient border wrapper (`p-[1.5px]`), tabular numbers, and animated countup progress bars.
  - `TrustedMarquee`: Continuous auto-scrolling ticker for clients and partner institutions.
- **Routing & State**:
  - React Router (`BrowserRouter`) managing all 9 primary routes and dynamic slug detail routes (`/services/:slug`, `/training/:slug`, `/insights/:slug`), backed by `<ScrollToTop />` and a 404 fallback page.
  - Centralized content data store (`src/data/vccContent.ts`) compiled from authentic production assets and legacy databases.
  - Interactive Contact Enquiry form (`src/pages/Contact.tsx`) featuring client-side RFC 5322 regex validation, interactive submission feedback (`idle` -> `submitting` -> `success`), and `mailto:` fallback.
- **Deployment & Production Build**:
  - Standalone production distribution in `vcc_rebuild/dist/`.
  - Production Dockerfile and Nginx configuration (`try_files $uri $uri/ /index.html;`, gzip compression, 1-year immutable cache headers for `/assets/`).

---

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Scaffolding & Dependencies | Vite 7, React 19, TypeScript, Tailwind CSS 3.4, Lucide React scaffold in `vcc_rebuild` | M1 | Survey 3 |
| 2 | Brand Assets & Squircle Favicon | Migration of `logo-icon.png`, `logo-icon-white.png`, `logo-full.png`, `logo-white.png`, images, and squircle web favicon | M1 | Survey 1 & 2 |
| 3 | Corporate Design System & Tokens | Navy (`#060f24`), Azure (`#2563eb`), Cyan (`#06b6d4`), Slate neutrals, and custom keyframe animations | M1 | Survey 2 |
| 4 | Top Utility Contact Bar | Location badge, phone link, email link, and social profiles | M1 | Survey 2 & 3 |
| 5 | Glassmorphic Sticky Header | Scroll-reactive height compression, backdrop blur, active link underlines, squircle logo | M1 | Survey 2 & 3 |
| 6 | Mobile Navigation Drawer | Accessible responsive slide-over menu with route links and CTA | M1 | Survey 2 & 3 |
| 7 | Multi-Column Dark Footer | Upper enquiry ribbon, 4 columns (Brand, Quick Links, Services, Contact), back-to-top button | M1 | Survey 2 & 3 |
| 8 | Router & Scroll Restoration | 9 top-level routes + dynamic slug subroutes with automatic `<ScrollToTop />` and 404 handler | M1 | Survey 3 |
| 9 | Authentic Content Data Repository | Centralized TypeScript module containing all authentic copy, team bios, services, training, articles, careers | M2 | Survey 1 |
| 10 | Home Page (`/`) | Dark aurora hero, shine CTAs, 3D floating showcase, stat cards overlap, marquee, services grid, training highlights | M2 | Survey 1 & 2 |
| 11 | About Us Page (`/about`) | Company story, mission, vision, core values (Excellence, Integrity, Innovation, Collaboration), registrations | M2 | Survey 1 |
| 12 | Teams & Leadership Page (`/teams`) | Leadership profiles, roles, credentials, bios, and expert advisory network | M2 | Survey 1 |
| 13 | Services Catalog & Dynamic Pages (`/services`, `/services/:slug`) | 7 core service offerings with deliverables, methodology, and interactive FAQs | M2 | Survey 1 |
| 14 | Portfolio Page (`/portfolio`) | Project case studies across institutional, IT, and research domains with outcomes | M2 | Survey 1 |
| 15 | Training Programs & Dynamic Pages (`/training`, `/training/:slug`) | 4 comprehensive training curricula, course modules, certifications, and enrollment triggers | M2 | Survey 1 |
| 16 | Insights & Articles & Dynamic Pages (`/insights`, `/insights/:slug`) | Articles, thought leadership publications, tags, and reading views | M2 | Survey 1 |
| 17 | Careers Page (`/careers`) | Work culture, benefits, open positions, and application process | M2 | Survey 1 |
| 18 | Contact Us Page & Enquiry Form (`/contact`) | Contact details, office map card, validated enquiry form with real-time feedback & mailto fallback | M3 | Survey 1 & 3 |
| 19 | Responsive Layout Guardrails | Mobile-first responsiveness across 320px, 375px, 768px, 1024px, 1440px with zero horizontal scroll overflow | M3 | Survey 2 & 3 |
| 20 | Micro-Interactions & Animation Polish | Aurora drift, button shine, card lift (-6px), counter progress bars, and soft ping status indicator | M3 | Survey 2 |
| 21 | Production Docker & Nginx Deployment | Dockerfile, Nginx SPA config, and build bundle optimization (`dist/`) suitable for Hostinger VPS | M3 | Survey 3 |
| 22 | E2E Test Suite Validation | 100% pass across all 4 tiers of requirement-driven E2E tests | M4 | Dual-Track |
| 23 | Adversarial Coverage Hardening | White-box stress testing, boundary condition validation, and zero-defect signoff | M4 | Final Phase |

---

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| Test | E2E Testing Suite Track | Design and implement opaque-box test runner and test cases across Tiers 1-4 | none | DONE (61/61 pass, live SSR) |
| M1 | Foundation, Tokens & Shell | Vite + React scaffold, Tailwind theme, brand assets, Header, Utility Bar, Footer, Router | none | DONE (Gate 2 PASS) |
| M2 | Content Fidelity & 9 Routes | Authentic content store, Home, About, Teams, Services, Portfolio, Training, Insights, Careers | M1 | DONE (Integrated & verified) |
| M3 | Interactive Form, Responsive & Deploy | Contact form validation & feedback states, mobile overflow audit, Dockerfile & Nginx setup | M2 | DONE (Verified by Challengers) |
| M4 | Final Milestone: E2E Pass & Hardening | Pass 100% of E2E tests in TEST_READY.md, adversarial stress testing, and production build verification | Test, M3 | DONE (Auditor CLEAN, Gate 2 PASS) |

---

## Interface Contracts

### Content Store ↔ Page Components (`src/data/vccContent.ts`)
```typescript
export interface ServiceItem {
  slug: string;
  title: string;
  short: string;
  iconName: string;
  items: string[];
  description: string;
  process: string[];
  faqs: { q: string; a: string }[];
}

export interface TrainingProgram {
  slug: string;
  title: string;
  short: string;
  duration: string;
  level: string;
  modules: string[];
  description: string;
  outcomes: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image?: string;
}

export interface InsightArticle {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  summary: string;
  content: string[];
  tags: string[];
}
```

### Layout Shell ↔ Router Pages
- `Layout.tsx` wraps all route views with `TopUtilityBar`, `StickyHeader`, `<main class="flex-1 min-h-[calc(100vh-160px)]">`, and `Footer`.
- Global `<ScrollToTop />` listens to `location.pathname` and `location.hash` to ensure viewport is always positioned correctly upon route navigation.

### Contact Form State Contract
```typescript
export interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  subject: string;
  message: string;
}

export type FormStatus = 'idle' | 'submitting' | 'success' | 'error';
```

---

## Code Layout
- Target Directory: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`
```
vcc_rebuild/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── Dockerfile
├── nginx.conf
├── public/
│   ├── favicon.ico
│   ├── logo-icon.png
│   ├── logo-icon-white.png
│   ├── logo-full.png
│   ├── logo-white.png
│   └── images/
│       ├── hero.png
│       ├── ai-training.png
│       ├── insight-ai.png
│       ├── story-research.png
│       └── training.png
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── components/
    │   ├── TopUtilityBar.tsx
    │   ├── StickyHeader.tsx
    │   ├── MobileDrawer.tsx
    │   ├── Footer.tsx
    │   ├── ScrollToTop.tsx
    │   ├── StatCard.tsx
    │   ├── SectionHeading.tsx
    │   └── TrustedMarquee.tsx
    ├── data/
    │   └── vccContent.ts
    └── pages/
        ├── Home.tsx
        ├── About.tsx
        ├── Teams.tsx
        ├── Services.tsx
        ├── ServiceDetail.tsx
        ├── Portfolio.tsx
        ├── Training.tsx
        ├── TrainingDetail.tsx
        ├── Insights.tsx
        ├── InsightDetail.tsx
        ├── Careers.tsx
        ├── Contact.tsx
        └── NotFound.tsx
```
