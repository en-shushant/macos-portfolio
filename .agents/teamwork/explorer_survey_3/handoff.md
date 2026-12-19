# Technical Architecture, Router & Build Pipeline Specification Report

**Agent**: Explorer Survey 3 (Technical Architecture Explorer)  
**Date**: 2026-10-15  
**Target Project**: Vision Core Consulting Website Rebuild (`vcc_rebuild`)  
**Workspace Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`  
**Working Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_3`  

---

## 1. Observation

### 1.1 Target Workspace State
- Executed `list_dir` on `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`:
  - Result: `directory /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild does not exist`.
  - Current status: Clean slate. The rebuild directory must be scaffolded and initialized from scratch.

### 1.2 System Environment
- Command: `node -v && npm -v`
  - Output:
    ```
    v26.5.1
    11.17.0
    ```
  - Confirmed modern Node.js 26 runtime and npm 11 package manager supporting ES modules, Vite 7, React 19, and TypeScript 5.9.

### 1.3 Reference Design Implementation (`trainingcenternepal.com`)
- Located reference codebase at `/Users/vikram/File System/Personal Folder/IT/UTTE Website`:
  - `package.json`: Vite 7 (`vite: ^7.2.4`), React 19 (`react: ^19.2.0`), React Router 7 (`react-router: ^7.6.1`), Tailwind CSS 3.4 (`tailwindcss: ^3.4.19`), Lucide React (`lucide-react: ^0.562.0`).
  - `src/App.tsx`:
    - Employs a dedicated `<HashScrollHandler />` executing `window.scrollTo(0, 0)` on page navigation and smooth scrolling to element id when a hash is present:
      ```tsx
      function HashScrollHandler() {
        const { pathname, hash } = useLocation()
        useEffect(() => {
          if (hash) {
            const id = hash.replace('#', '')
            const t = setTimeout(() => {
              const el = document.getElementById(id)
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }, 120)
            return () => clearTimeout(t)
          }
          window.scrollTo(0, 0)
        }, [pathname, hash])
        return null
      }
      ```
  - `src/sections/Header.tsx`: Sticky navigation bar with `sticky top-0 z-50 bg-white/95 backdrop-blur`, logo branding on left, desktop navigation menu, contact phone number, primary CTA button (`Apply Online`), and responsive mobile drawer toggle (`Sheet` component from Radix UI).
  - `src/sections/Hero.tsx`: Aurora/mesh gradient background, bold multi-line typography hierarchy (`sm:text-5xl lg:text-6xl xl:text-7xl`), badge highlights (`bg-ochre/10 text-ochre`), primary and secondary CTA buttons, floating stat cards with micro-borders (`shadow-soft`, `shadow-lifted`), and a 4-column metric counter bar.
  - `src/sections/Footer.tsx`: Dark 4-column footer (`bg-slate-900 text-slate-300`) with decorative top border gradient, brand identity column, Quick Links, Program catalog, full contact info (MapPin, Phone, Mail, Facebook), and bottom copyright bar.
  - `src/sections/Contact.tsx`: Interactive enquiry form with contact cards on left, map embed, and client-side form submission state switching to a confirmation screen (`sent` state with checkmark).

### 1.4 Production Deployment & Docker/Nginx Infrastructure
- Located production container infrastructure at `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration`:
  - `deploy/Dockerfile` (Lines 1-5):
    ```dockerfile
    FROM nginx:1.27-alpine
    ARG SITE
    COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
    COPY ${SITE}/ /usr/share/nginx/html/
    ```
  - `deploy/nginx.conf` (Lines 1-13):
    ```nginx
    server {
      listen 80;
      root /usr/share/nginx/html;
      index index.html;
      gzip on;
      gzip_types text/css application/javascript application/json image/svg+xml;

      location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; try_files $uri =404; }
      location /static/ { expires 1y; add_header Cache-Control "public, immutable"; try_files $uri =404; }
      location = /index.html { add_header Cache-Control "no-cache"; }
      location / { try_files $uri $uri/ /index.html; }
    }
    ```
  - `deploy/docker-compose.yml`:
    ```yaml
    services:
      vccwebsite:
        build: { context: .., dockerfile: deploy/Dockerfile, args: { SITE: vccwebsite } }
        restart: unless-stopped
        ports: ["127.0.0.1:8081:80"]
    ```
  - `vcc-sites-migration/vccwebsite/`:
    - Production build assets verified: `logo-full.png` (2.2 MB), `logo-white.png` (1.3 MB), `logo-icon.png` (1.4 MB), `logo-icon-white.png` (867 KB), `images/hero.png` (2.4 MB), `images/ai-training.png` (2.1 MB), `images/insight-ai.png` (1.6 MB), `images/story-research.png` (2.1 MB), `images/training.png` (2.1 MB).
    - Previous production JS bundle confirms the existing 9 routes:
      `"/about"`, `"/careers"`, `"/contact"`, `"/insights"`, `"/portfolio"`, `"/services"`, `"/teams"`, `"/training"`, and `"/"`.

### 1.5 Legacy Content Data
- Located legacy JSON data inside `/Users/vikram/File System/Personal Folder/IT/VCC.zip`:
  - `VCC/content/settings.json`: Site name (`Vision Core Consulting Pvt. Ltd.`), tagline (`Transforming Vision into Value`), email (`info@visioncore.com.np`), phone (`+977-61-123456`), address (`Pokhara, Kaski, Nepal`), socials (Facebook, LinkedIn, Twitter).
  - `VCC/content/services.json`: 4 key services with slugs (`management-consulting`, `it-consulting`, `software-development`, `skill-development`), descriptions, and offerings.
  - `VCC/content/team.json`: Team roster including Managing Director, Head of IT Consulting, Lead Software Developer, Training & Development Manager.
  - `VCC/content/pages.json`: Copy for Home (hero title, about summary, stats, why choose reasons, CTA), About Us (story, mission, vision, core values: Excellence, Integrity, Innovation, Collaboration), and Contact.

---

## 2. Logic Chain

1. **Workspace Greenfield Construction**:
   - Because `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild` does not exist yet (Observation 1.1), the project structure must be cleanly specified and generated with standardized Vite + React + TypeScript configuration files rather than attempting an in-place mutation.
   - Node v26 and npm 11 (Observation 1.2) provide full compatibility for Vite 7, React 19, TypeScript 5.9, and Tailwind CSS 3.4 without compatibility flags.

2. **Stack Alignment with Reference Architecture**:
   - The reference project `UTTE Website` (Observation 1.3) demonstrates that a stack of `vite` + `react` + `react-router` + `tailwindcss` + `lucide-react` directly achieves the required design language (aurora hero, glassmorphic sticky header, cards, responsive drawer).
   - Replicating this stack inside `vcc_rebuild` ensures zero bloat, high dev performance, and 100% layout consistency with `trainingcenternepal.com`.

3. **Routing Topology & Deep Linking**:
   - The user request and previous production bundle (Observations 1.4, 1.5) require 9 distinct top-level routes plus dynamic subroutes for detail pages:
     - `/` (Home)
     - `/about` (About Us)
     - `/teams` (Teams & Leadership)
     - `/services` and `/services/:slug` (Services Catalog & Detail)
     - `/portfolio` (Portfolio / Case Studies)
     - `/training` and `/training/:slug` (Training Programs & Detail)
     - `/insights` and `/insights/:slug` (Insights, Articles & Detail)
     - `/careers` (Careers & Culture)
     - `/contact` (Contact Us & Enquiry Form)
     - `*` (Polished 404 Not Found fallback)
   - Because the target deployment runs behind Nginx using `try_files $uri $uri/ /index.html;` (Observation 1.4), standard HTML5 `BrowserRouter` with path-based routing works seamlessly for all deep links without hash fragments.
   - A `<ScrollToTop />` component must be placed at the router root to reset the scroll position to `(0, 0)` on page navigation or smoothly scroll to `#anchor` if present.

4. **Contact Form Validation & State Machine**:
   - To deliver the validated enquiry form required by R2 without third-party dependencies, a typed React hook pattern (`useState`) with client-side regex validation handles:
     - Field validation: `name` (min 2 chars), `email` (RFC 5322 regex), `phone` (optional/regex), `service` (selection), `subject` (min 3 chars), `message` (min 10 chars).
     - State machine: `idle` -> `submitting` (disables inputs, displays `Loader2` spinner) -> `success` (renders confirmation card with checkmark) | `error` (displays contextual error alerts).
     - Fail-safe fallback: Generates a pre-filled `mailto:info@visioncore.com.np?subject=...&body=...` link so the user is never stranded if an API call fails or the client is offline.

5. **Responsive Layout System & Guardrails**:
   - Breakpoints aligned to standard screens: 320px (compact mobile), 375px (standard mobile), 768px (tablet), 1024px (desktop), 1440px (wide desktop).
   - Horizontal overflow protection: `overflow-x-clip` on root, max width bounding `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`, and fluid image sizing `max-w-full h-auto`.
   - Header architecture: Top utility bar collapses on `< md`, sticky glassmorphic navbar shows logo + hamburger on `< lg`, and full navigation + CTA on `>= lg`. Mobile drawer renders a full-height slide-over sheet with backdrop blur.

6. **VPS Deployment & Build Pipeline**:
   - The production distribution in `vcc_rebuild/dist` must align with `vcc-sites-migration/deploy/Dockerfile` and `nginx.conf` (Observation 1.4).
   - Bundling must split chunks (`vendor-react`, `vendor-icons`), hash filenames with immutable headers (`/assets/*`), disable sourcemaps, and ensure `dist/index.html` is self-contained and ready to copy directly into `/usr/share/nginx/html/` or `vcc-sites-migration/vccwebsite/`.

---

## 3. Caveats

1. **Workspace Greenfield State**: Because `/vcc_rebuild` is not yet created, all files (configs, assets, components) must be initialized during the build phase by the team.
2. **Backend Form Endpoint**: As an unbloated static SPA deployed on Nginx, there is no native PHP/Node backend server by default. The contact form is designed with an interactive client-side submission state and an automated `mailto:` fallback trigger, which is standard for static business SPAs unless a third-party form service (e.g., Formspree, Formspark) is configured.
3. **Asset Migration**: The existing high-resolution brand assets located in `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite` must be copied into `vcc_rebuild/public/` during project initialization.

---

## 4. Conclusion & Technical Blueprint

### 4.1 Target Project Directory Structure

```
vcc_rebuild/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── public/
│   ├── favicon.png
│   ├── logo-full.png
│   ├── logo-white.png
│   ├── logo-icon.png
│   ├── logo-icon-white.png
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
    ├── data/
    │   ├── siteContent.ts        # Typed single source of truth (settings, contacts, nav)
    │   ├── services.ts           # Service offerings, slugs, icons, deliverables
    │   ├── training.ts           # Training modules, syllabus, prerequisites
    │   ├── portfolio.ts          # Case studies, project summaries, metrics
    │   ├── insights.ts           # Articles, blog posts, whitepapers
    │   └── team.ts               # Executive team, leadership bios, contact links
    ├── components/
    │   ├── layout/
    │   │   ├── UtilityBar.tsx     # Top contact bar (phone, email, hours, socials)
    │   │   ├── Header.tsx         # Sticky glassmorphic navbar with active route styling
    │   │   ├── MobileDrawer.tsx   # Slide-over navigation drawer for mobile/tablet
    │   │   ├── Footer.tsx         # Dark multi-column footer matching reference site
    │   │   └── Layout.tsx         # Master layout wrapper with Outlet & ScrollToTop
    │   ├── ui/
    │   │   ├── Button.tsx         # Button variants: primary, secondary, outline, ghost
    │   │   ├── Badge.tsx          # Pill tags for categories, stats, and badges
    │   │   ├── Card.tsx           # Glassmorphic and subtle-bordered card containers
    │   │   ├── Input.tsx          # Form input with validation states
    │   │   ├── Textarea.tsx       # Form textarea with validation states
    │   │   └── AuroraGlow.tsx     # Mesh gradient background & glow overlays
    │   └── common/
    │       ├── ScrollToTop.tsx    # Scroll reset and hash-anchor navigation handler
    │       ├── Breadcrumbs.tsx    # Accessible breadcrumb trail for subroutes
    │       └── SectionHeading.tsx # Reusable section title + subtitle + badge
    └── pages/
        ├── HomePage.tsx           # /
        ├── AboutPage.tsx          # /about
        ├── TeamsPage.tsx          # /teams
        ├── ServicesPage.tsx       # /services
        ├── ServiceDetailPage.tsx   # /services/:slug
        ├── PortfolioPage.tsx      # /portfolio
        ├── TrainingPage.tsx       # /training
        ├── TrainingDetailPage.tsx  # /training/:slug
        ├── InsightsPage.tsx       # /insights
        ├── InsightDetailPage.tsx   # /insights/:slug
        ├── CareersPage.tsx        # /careers
        ├── ContactPage.tsx        # /contact
        └── NotFoundPage.tsx       # *
```

---

### 4.2 Exact Configuration Specifications

#### 1. `package.json`
```json
{
  "name": "vcc-rebuild",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "clsx": "^2.1.1",
    "lucide-react": "^1.16.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-router-dom": "^7.2.0",
    "tailwind-merge": "^3.0.0"
  },
  "devDependencies": {
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "autoprefixer": "^10.4.23",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.19",
    "tailwindcss-animate": "^1.0.7",
    "typescript": "~5.9.3",
    "vite": "^7.2.4"
  }
}
```

#### 2. `vite.config.ts`
```ts
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
})
```

#### 3. `tailwind.config.js`
```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Vision Core Corporate Color System
        navy: {
          50: '#f0f4fd',
          100: '#e0e9fa',
          200: '#c2d4f6',
          300: '#94b4f0',
          400: '#5f8ee8',
          500: '#386be0',
          600: '#2550cf',
          700: '#1e3eb1',
          800: '#1c3490',
          900: '#0f172a',
          950: '#0a0f1d',
        },
        azure: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        cyan: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
        ochre: {
          DEFAULT: '#f97316',
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(10, 15, 29, 0.08)',
        glow: '0 0 30px -5px rgba(6, 182, 212, 0.25)',
        lifted: '0 12px 40px -4px rgba(10, 15, 29, 0.16)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'pulse-slow': 'pulseSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

#### 4. `src/components/common/ScrollToTop.tsx`
```tsx
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '')
      const timer = setTimeout(() => {
        const element = document.getElementById(id)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 100)
      return () => clearTimeout(timer)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}
```

#### 5. `src/App.tsx` (Route Architecture)
```tsx
import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import ScrollToTop from '@/components/common/ScrollToTop'

import HomePage from '@/pages/HomePage'
import AboutPage from '@/pages/AboutPage'
import TeamsPage from '@/pages/TeamsPage'
import ServicesPage from '@/pages/ServicesPage'
import ServiceDetailPage from '@/pages/ServiceDetailPage'
import PortfolioPage from '@/pages/PortfolioPage'
import TrainingPage from '@/pages/TrainingPage'
import TrainingDetailPage from '@/pages/TrainingDetailPage'
import InsightsPage from '@/pages/InsightsPage'
import InsightDetailPage from '@/pages/InsightDetailPage'
import CareersPage from '@/pages/CareersPage'
import ContactPage from '@/pages/ContactPage'
import NotFoundPage from '@/pages/NotFoundPage'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:slug" element={<ServiceDetailPage />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="training" element={<TrainingPage />} />
          <Route path="training/:slug" element={<TrainingDetailPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="insights/:slug" element={<InsightDetailPage />} />
          <Route path="careers" element={<CareersPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  )
}
```

---

### 4.3 Form Validation Logic & Interaction State Model

```ts
export interface ContactFormValues {
  name: string
  email: string
  phone: string
  service: string
  subject: string
  message: string
}

export interface ValidationErrors {
  name?: string
  email?: string
  phone?: string
  service?: string
  subject?: string
  message?: string
}

export function validateContactForm(values: ContactFormValues): ValidationErrors {
  const errors: ValidationErrors = {}

  // Name validation
  if (!values.name.trim()) {
    errors.name = 'Full name is required.'
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  }

  // Email validation (RFC 5322 regex)
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
  if (!values.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!emailRegex.test(values.email.trim())) {
    errors.email = 'Please provide a valid email address.'
  }

  // Phone validation (optional or Nepali/intl format)
  if (values.phone.trim()) {
    const cleanPhone = values.phone.replace(/[\s-+]/g, '')
    if (cleanPhone.length < 7 || cleanPhone.length > 15 || !/^\d+$/.test(cleanPhone)) {
      errors.phone = 'Please enter a valid phone number.'
    }
  }

  // Subject validation
  if (!values.subject.trim()) {
    errors.subject = 'Subject is required.'
  } else if (values.subject.trim().length < 3) {
    errors.subject = 'Subject must be at least 3 characters.'
  }

  // Message validation
  if (!values.message.trim()) {
    errors.message = 'Message cannot be empty.'
  } else if (values.message.trim().length < 10) {
    errors.message = 'Please provide a message of at least 10 characters.'
  }

  return errors
}
```

**Interaction States Table**:
| State | Trigger | Visual UI Feedback | Action |
|---|---|---|---|
| `idle` | Page load / reset | Clean bordered inputs with clear placeholder text | Awaiting user input |
| `typing` | User focus/input | Glowing azure border (`ring-2 ring-azure-500/20 border-azure-500`) | Clears corresponding field error |
| `invalid` | blur or submit with errors | Red border (`border-red-500`), AlertCircle icon, red error helper text | Halts submission, focus first invalid field |
| `submitting` | valid form submitted | Button disabled, `Loader2` animated spinner, "Sending Message..." | Simulates network dispatch / triggers mailto backup |
| `success` | submission confirmed | Animated card with emerald `CheckCircle2`, thank-you message, confirmation copy | Displays "Send another message" reset button |

---

### 4.4 Responsive Layout Constraints & Breakpoint System

| Breakpoint | Viewport Width | Navigation UI | Grid Columns | Typography (Hero / H2) | Spacing |
|---|---|---|---|---|---|
| **`xs`** | 320px - 374px | Sticky header + hamburger drawer; UtilityBar hidden | 1 column for all cards | 28px / 20px | `px-4 py-8` |
| **`sm`** | 375px - 639px | Sticky header + hamburger drawer; UtilityBar phone only | 1 col cards, 2 col stats | 34px / 24px | `px-5 py-12` |
| **`md`** | 768px - 1023px | UtilityBar visible (phone + email); Header with drawer | 2 columns for services/courses | 44px / 30px | `px-6 py-16` |
| **`lg`** | 1024px - 1279px | Full desktop nav + "Book Consultation" CTA; UtilityBar full | 3 columns for services, 2 col hero | 56px / 36px | `px-8 py-20` |
| **`xl`** | 1280px+ | Full desktop nav, 4-col footer, max container 1280px | 3-4 columns, dual-column hero | 68px / 44px | `px-8 py-24` |

**Guardrails Against Horizontal Scrolling**:
- Root wrapper styled with `min-h-screen flex flex-col overflow-x-clip`.
- Containers constrained with `w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.
- Images specified with `w-full h-auto object-cover` or explicit aspect ratios (`aspect-video`, `aspect-[4/3]`).
- Tables and wide code/stat blocks wrapped in `<div className="overflow-x-auto">`.

---

### 4.5 Production VPS Deployment & Nginx Package

The final distribution generated by `npm run build` will reside in `vcc_rebuild/dist`.

**Nginx Configuration (`nginx.conf`) for Hostinger VPS**:
```nginx
server {
  listen 80;
  server_name visioncore.com.np www.visioncore.com.np;
  root /usr/share/nginx/html;
  index index.html;

  # Gzip Compression
  gzip on;
  gzip_vary on;
  gzip_min_length 1024;
  gzip_proxied any;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

  # Security Headers
  add_header X-Frame-Options "SAMEORIGIN" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-XSS-Protection "1; mode=block" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  # Static Assets Caching (1 year immutable)
  location /assets/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    try_files $uri =404;
  }

  location /images/ {
    expires 30d;
    add_header Cache-Control "public, max-age=2592000";
    try_files $uri =404;
  }

  # HTML Entry Point (No-cache for instant SPA updates)
  location = /index.html {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
  }

  # SPA Fallback for all 9 routes and dynamic subroutes
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

**Docker Container Build (`deploy/Dockerfile`)**:
```dockerfile
# Multi-stage production container
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 5. Verification Method

To independently verify this technical architecture specification:

1. **Verify Environment Readiness**:
   ```bash
   node -v # Returns >= 20 (Observed v26.5.1)
   npm -v  # Returns >= 10 (Observed 11.17.0)
   ```

2. **Verify Reference Design Codebase & Tokens**:
   Inspect `/Users/vikram/File System/Personal Folder/IT/UTTE Website/src/sections/Header.tsx`, `Hero.tsx`, and `Footer.tsx` to verify matching class patterns and responsive layout tokens.

3. **Verify Hostinger Deployment Configuration**:
   Inspect `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/deploy/nginx.conf` and `Dockerfile` to confirm SPA routing fallback (`try_files $uri $uri/ /index.html;`) and gzip settings.

4. **Post-Scaffold Build Verification (for Implementation Team)**:
   Once the implementation agent scaffolds `vcc_rebuild`:
   ```bash
   cd "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild"
   npm install
   npm run build
   ```
   - Success condition: `npm run build` exits with code 0, emitting clean bundles to `vcc_rebuild/dist` with zero TypeScript or syntax errors.
   - Route verification: Inspect built chunks to verify all 9 routes and subroutes are mapped.
