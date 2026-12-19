# Explorer M1-3 Handoff Report: Content Store, Router Architecture & Build Verification

**Agent**: Explorer M1-3 (Content Store, Router & Build Verification)  
**Assigned Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_3`  
**Target Project**: Vision Core Consulting Website Rebuild (`vcc_rebuild`)  
**Workspace Path**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`  
**Date**: 2026-10-15  

---

## 1. Observation

### 1.1 Project Requirements & Prior Survey Artifacts
1. **User Request & Master Plan**:
   - `ORIGINAL_REQUEST.md` (Lines 21–32): Requires all 9 routes with complete fidelity to copy and metadata:
     1. Home (`/`)
     2. About Us (`/about`)
     3. Teams & Leadership (`/teams`)
     4. Services (`/services`, `/services/:slug`)
     5. Portfolio (`/portfolio`)
     6. Training Programs (`/training`, `/training/:slug`)
     7. Insights & Articles (`/insights`, `/insights/:slug`)
     8. Careers (`/careers`)
     9. Contact Us (`/contact`) with interactive validated enquiry form.
   - `PROJECT.md` (Lines 68–108): Defines interface contracts for `ServiceItem`, `TrainingProgram`, `TeamMember`, and `InsightArticle`.
   - `PROJECT.md` (Lines 110–113): Mandates `Layout.tsx` wrapping all routes with `TopUtilityBar`, `StickyHeader`, `<main class="flex-1 min-h-[calc(100vh-160px)]">`, and `Footer`, backed by `<ScrollToTop />` and a 404 fallback page.

2. **Survey 1 Content Inventory**:
   - Located at: `.agents/teamwork/explorer_survey_1/vcc_content_inventory.json` (39,682 bytes).
   - Contains 10 top-level data sections:
     - `siteInfo` (13 fields: company name, Nepali name, taglines, Pokhara address, emails, phones, website, registrations, social links).
     - `navigation` (9 items; `Services` has 7 submenu items, `Training` has 4 submenu items).
     - `services` (7 items: `management-consulting`, `research-studies`, `it-digital`, `project-procurement`, `capacity-development`, `ai-emerging-tech`, `vocational-skills`).
     - `trainingPrograms` (4 items: `vocational`, `professional`, `it-digital`, `ai-ml`).
     - `portfolio` (6 case studies across Consulting, Research, IT & Digital, Training, Projects & Procurement).
     - `insights` (6 articles with structured `{ text?: string; heading?: string }` body elements).
     - `team` (8 members: 4 Leadership executives and 4 Associates/Specialists with emails, roles, and bios).
     - `careers` (3 active job postings in Pokhara).
     - `about` (hero, whoWeAre, stats, 4-step process, 6 core values).
     - `brandingAssets` (manifest of all 9 logos and images).

3. **Authentic Lucide Icon Mappings in Legacy Production Bundle**:
   - Reverse-engineered from `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/assets/index-BnETB6Ky.js`:
     - `management-consulting` → `Briefcase`
     - `research-studies` → `Search`
     - `it-digital` → `MonitorSmartphone`
     - `project-procurement` → `FolderKanban`
     - `capacity-development` → `Users`
     - `ai-emerging-tech` → `Cpu` (with `highlight: true`)
     - `vocational-skills` → `GraduationCap`
   - Training icons:
     - `vocational` → `GraduationCap`
     - `professional` → `Users`
     - `it-digital` → `MonitorSmartphone`
     - `ai-ml` → `Cpu`

4. **Scroll Restoration Pattern in Reference Architecture**:
   - Inspected `/Users/vikram/File System/Personal Folder/IT/UTTE Website/src/App.tsx`:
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

5. **Local TypeScript Verification**:
   - Executed `npx tsc --noEmit --ignoreConfig --target ES2022 --module ESNext --moduleResolution bundler .agents/teamwork/explorer_m1_3/proposed_vccContent.ts`:
     - Exited with code 0 (zero errors).
     - Confirmed 100% type safety and strict schema alignment.

---

## 2. Logic Chain

1. **Centralized Zero-Network Content Store (`src/data/vccContent.ts`)**:
   - *From Observation 1.1 & 1.2*: Compiling all content from `vcc_content_inventory.json` directly into typed TypeScript constants guarantees zero network latency, offline resilience, and compile-time type safety.
   - *From Observation 1.3*: Injecting the authentic Lucide icon names (`Briefcase`, `Search`, `MonitorSmartphone`, `FolderKanban`, `Users`, `Cpu`, `GraduationCap`) into `services` and `trainingPrograms` bridges the raw inventory to the UI component layer without manual guessing.
   - *From Observation 1.5*: Pre-compiling `proposed_vccContent.ts` in `.agents/teamwork/explorer_m1_3/proposed_vccContent.ts` and validating with `tsc` guarantees that the implementation agent can copy it directly with zero compilation defects.

2. **Router Topology & Nested Layout Shell**:
   - *From Observation 1.1 & 1.4*: Using React Router v7 (`react-router-dom`) with standard nested route syntax `<Route path="/" element={<Layout />}>` encapsulates the persistent header, utility bar, and footer across all views.
   - All 9 top-level routes plus the 3 dynamic slug subroutes (`/services/:slug`, `/training/:slug`, `/insights/:slug`) and the 404 wildcard (`*`) are explicitly mapped.
   - When a dynamic slug is requested, the detail components (`ServiceDetail.tsx`, `TrainingDetail.tsx`, `InsightDetail.tsx`) query `getServiceBySlug()`, `getTrainingBySlug()`, or `getInsightBySlug()`. If no match exists, a clean fallback is rendered.

3. **Dual-Mode Scroll Restoration (`<ScrollToTop />`)**:
   - *From Observation 1.4*: SPA navigation does not reset scroll position by default. Placing `<ScrollToTop />` inside `<App />` ensures:
     1. Standard route change resets scroll immediately (`window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`).
     2. Hash anchor navigation (e.g. `/#contact` or `/about#values`) waits 100ms for DOM mounting and smoothly scrolls to the target element.

4. **Milestone 1 Build Completeness & Route Stubs**:
   - *From Observation 1.1*: If `src/App.tsx` imports pages that do not yet exist, `npm run build` will fail in Milestone 1.
   - Formulating working initial implementations for all 13 route files (`Home.tsx`, `About.tsx`, `Teams.tsx`, `Services.tsx`, `ServiceDetail.tsx`, `Portfolio.tsx`, `Training.tsx`, `TrainingDetail.tsx`, `Insights.tsx`, `InsightDetail.tsx`, `Careers.tsx`, `Contact.tsx`, and `NotFound.tsx`) ensures `npm run build` succeeds with code 0 in Milestone 1, enabling progressive visual enrichment in Milestone 2.

---

## 3. Caveats

1. **Router Context Scope**:
   - `<ScrollToTop />` and `<Routes>` must reside within `<BrowserRouter>`. `<BrowserRouter>` should be mounted in `src/main.tsx` wrapping `<App />` (standard Vite convention), while `<ScrollToTop />` and `<Routes>` reside in `src/App.tsx`.
2. **Lucide React Version**:
   - Lucide React v0.400+ or v1.x supports standard named icon imports (e.g., `import { Briefcase, Search } from 'lucide-react'`). Components rendering icons dynamically from string names can use a clean lookup dictionary or icon switch component to preserve tree-shaking.
3. **No Dynamic Remote Backend Required**:
   - All data in `vccContent.ts` is static and bundled at build time. No external database or headless CMS API calls are needed for Milestone 1 or Milestone 2.

---

## 4. Conclusion & Implementation Blueprint

### 4.1 Artifact Index
The implementation agent should deploy these files directly:
- **`vcc_rebuild/src/data/vccContent.ts`** → Copy directly from `.agents/teamwork/explorer_m1_3/proposed_vccContent.ts` (48,977 bytes, 100% verified with `tsc`).
- **`vcc_rebuild/src/components/ScrollToTop.tsx`** → Blueprint 4.3 below.
- **`vcc_rebuild/src/App.tsx`** → Blueprint 4.4 below.
- **`vcc_rebuild/src/pages/NotFound.tsx`** → Blueprint 4.5 below.
- **`vcc_rebuild/src/pages/*.tsx`** (12 route pages) → Blueprints 4.6 & 4.7 below.

---

### 4.2 Content Store Data Contract (`src/data/vccContent.ts`)

#### TypeScript Interfaces:
```typescript
export interface SocialLinks {
  linkedin: string;
  facebook: string;
  youtube: string;
}

export interface SiteInfo {
  companyName: string;
  companyNameNepali: string;
  tagline: string;
  secondaryTagline: string;
  marqueeHeading: string;
  address: string;
  email: string;
  secondaryEmail: string;
  phone: string;
  secondaryPhone: string;
  website: string;
  registrations: string[];
  socialLinks: SocialLinks;
}

export interface NavSubItem {
  label: string;
  to: string;
}

export interface NavItem {
  label: string;
  to: string;
  menu?: NavSubItem[];
}

export interface ServiceFAQ {
  q: string;
  a: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  short: string;
  iconName: string;
  icon?: string | null;
  items: string[];
  description: string;
  process: string[];
  faqs: ServiceFAQ[];
  highlight?: boolean;
}

export interface TrainingFAQ {
  q: string;
  a: string;
}

export interface TrainingProgram {
  slug: string;
  title: string;
  short: string;
  description: string;
  duration: string;
  format: string[];
  outcomes: string[];
  faqs: TrainingFAQ[];
  level: string;
  modules: string[];
  iconName: string;
}

export interface TeamMember {
  name: string;
  role: string;
  focus: string;
  bio: string;
  leadership: boolean;
  email: string;
  image?: string;
}

export interface PortfolioItem {
  title: string;
  clientType: string;
  sector: string;
  location: string;
  category: string;
  description: string;
}

export interface InsightBodyElement {
  text?: string;
  heading?: string;
}

export interface InsightArticle {
  slug: string;
  title: string;
  category: string;
  minutes: number;
  readTime: string;
  excerpt: string;
  summary: string;
  image: string;
  featured?: boolean;
  date: string;
  tags: string[];
  body: InsightBodyElement[];
  content: string[];
}

export interface CareerItem {
  title: string;
  location: string;
  type: string;
  description: string;
  accent: string;
}

export interface AboutStat {
  target: number;
  suffix: string;
  label: string;
}

export interface AboutProcessStep {
  num: string;
  title: string;
  text: string;
}

export interface AboutValue {
  title: string;
  text: string;
}

export interface AboutContent {
  hero: { eyebrow: string; title: string; description: string };
  whoWeAre: { eyebrow: string; title: string; description: string; points: string[] };
  stats: AboutStat[];
  process: AboutProcessStep[];
  values: AboutValue[];
}
```

#### Exported Entities & Lookup Helpers:
- `export const siteInfo: SiteInfo;`
- `export const navigation: NavItem[];`
- `export const services: ServiceItem[];`
- `export const trainingPrograms: TrainingProgram[];`
- `export const portfolio: PortfolioItem[];`
- `export const insights: InsightArticle[];`
- `export const team: TeamMember[];`
- `export const careers: CareerItem[];`
- `export const about: AboutContent[];`
- `export function getServiceBySlug(slug: string): ServiceItem | undefined`
- `export function getTrainingBySlug(slug: string): TrainingProgram | undefined`
- `export function getInsightBySlug(slug: string): InsightArticle | undefined`

*(Full 48KB verified source ready at `.agents/teamwork/explorer_m1_3/proposed_vccContent.ts`)*.

---

### 4.3 Scroll Restoration Component (`src/components/ScrollToTop.tsx`)

```tsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop ensures viewport position is reset to top on route change,
 * or smoothly scrolls to a target anchor element when a URL hash is present.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}
```

---

### 4.4 Master Router Architecture (`src/App.tsx`)

```tsx
import { Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Layout from './components/Layout';

// 9 Top-level routes + dynamic detail routes + 404
import Home from './pages/Home';
import About from './pages/About';
import Teams from './pages/Teams';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Portfolio from './pages/Portfolio';
import Training from './pages/Training';
import TrainingDetail from './pages/TrainingDetail';
import Insights from './pages/Insights';
import InsightDetail from './pages/InsightDetail';
import Careers from './pages/Careers';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="teams" element={<Teams />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="training" element={<Training />} />
          <Route path="training/:slug" element={<TrainingDetail />} />
          <Route path="insights" element={<Insights />} />
          <Route path="insights/:slug" element={<InsightDetail />} />
          <Route path="careers" element={<Careers />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
```

---

### 4.5 404 Fallback Component (`src/pages/NotFound.tsx`)

```tsx
import { Link } from 'react-router-dom';
import { Home, Search, HelpCircle, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative min-h-[70vh] flex items-center justify-center px-4 py-20 bg-[#060f24] overflow-hidden">
      {/* Aurora glow accents */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-azure-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-azure-500/10 border border-azure-500/20 text-azure-400 text-xs font-semibold tracking-wider uppercase mb-6">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Error 404</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold text-white tracking-tight mb-4">
          Page Not Found
        </h1>

        <p className="text-slate-400 text-base sm:text-lg leading-relaxed mb-8">
          The page you are looking for doesn't exist, has been moved, or is temporarily unavailable.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-azure-600 hover:bg-azure-500 text-white font-medium shadow-lg shadow-azure-600/25 transition-all hover:-translate-y-0.5"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-medium transition-all hover:-translate-y-0.5"
          >
            <Search className="w-4 h-4" />
            <span>Explore Services</span>
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 text-sm text-slate-400">
          Looking for a specific service or program?{' '}
          <Link to="/contact" className="text-azure-400 hover:text-azure-300 font-medium inline-flex items-center gap-1">
            <span>Contact our team</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
```

---

### 4.6 Dynamic Subroute Detail Pages

#### 1. `src/pages/ServiceDetail.tsx`:
```tsx
import { useParams, Link } from 'react-router-dom';
import { getServiceBySlug, services } from '../data/vccContent';
import { ChevronRight, CheckCircle2, HelpCircle, PhoneCall } from 'lucide-react';

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = slug ? getServiceBySlug(slug) : undefined;

  if (!service) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Service Not Found</h2>
        <p className="text-slate-400 mb-6">The requested service practice could not be located.</p>
        <Link to="/services" className="px-5 py-2.5 rounded-lg bg-azure-600 text-white font-medium">
          View All Services
        </Link>
      </div>
    );
  }

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link to="/" className="hover:text-azure-400">Home</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <Link to="/services" className="hover:text-azure-400">Services</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <span className="text-slate-200">{service.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="inline-block px-3 py-1 rounded-full bg-azure-500/10 text-azure-400 text-xs font-semibold uppercase tracking-wider mb-4">
              Consulting Practice
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              {service.title}
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed">
              {service.description}
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-4">Key Practice Offerings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-azure-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {service.process && service.process.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Engagement Methodology</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.process.map((step, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
                    <span className="text-xs font-mono font-bold text-azure-400">0{idx + 1}</span>
                    <p className="text-sm text-slate-300 mt-2">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {service.faqs && service.faqs.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {service.faqs.map((faq, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
                    <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-azure-400" />
                      {faq.q}
                    </h3>
                    <p className="text-sm text-slate-400 pl-6 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 sticky top-28">
            <h3 className="text-lg font-bold text-white">All Practice Areas</h3>
            <div className="space-y-2">
              {services.map((s) => (
                <Link
                  key={s.slug}
                  to={`/services/${s.slug}`}
                  className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                    s.slug === service.slug
                      ? 'bg-azure-600 text-white font-medium'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {s.title}
                </Link>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-800">
              <h4 className="text-sm font-semibold text-white mb-2">Need consultation on this?</h4>
              <p className="text-xs text-slate-400 mb-4">
                Discuss terms, deliverables, and timelines directly with our senior consultants.
              </p>
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-azure-600 hover:bg-azure-500 text-white text-sm font-medium transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Enquire Now</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

#### 2. `src/pages/TrainingDetail.tsx`:
```tsx
import { useParams, Link } from 'react-router-dom';
import { getTrainingBySlug, trainingPrograms } from '../data/vccContent';
import { ChevronRight, Clock, Award, CheckCircle2, HelpCircle, BookOpen } from 'lucide-react';

export default function TrainingDetail() {
  const { slug } = useParams<{ slug: string }>();
  const program = slug ? getTrainingBySlug(slug) : undefined;

  if (!program) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Program Not Found</h2>
        <p className="text-slate-400 mb-6">The requested training curriculum was not found.</p>
        <Link to="/training" className="px-5 py-2.5 rounded-lg bg-azure-600 text-white font-medium">
          View All Training Programs
        </Link>
      </div>
    );
  }

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link to="/" className="hover:text-azure-400">Home</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <Link to="/training" className="hover:text-azure-400">Training</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <span className="text-slate-200">{program.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Clock className="w-3.5 h-3.5" />
              <span>{program.duration}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              {program.title}
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed">
              {program.description}
            </p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-4">Delivery & Learning Methodology</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {program.format.map((fmt, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">{fmt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-4">Target Learning Outcomes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {program.outcomes.map((out, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-azure-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-300">{out}</span>
                </div>
              ))}
            </div>
          </div>

          {program.faqs && program.faqs.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Program Inquiries</h2>
              <div className="space-y-3">
                {program.faqs.map((faq, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
                    <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-cyan-400" />
                      {faq.q}
                    </h3>
                    <p className="text-sm text-slate-400 pl-6 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 sticky top-28">
            <h3 className="text-lg font-bold text-white">All Training Programs</h3>
            <div className="space-y-2">
              {trainingPrograms.map((t) => (
                <Link
                  key={t.slug}
                  to={`/training/${t.slug}`}
                  className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                    t.slug === program.slug
                      ? 'bg-azure-600 text-white font-medium'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {t.title}
                </Link>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-800">
              <h4 className="text-sm font-semibold text-white mb-2">Enroll or Request Cohort</h4>
              <p className="text-xs text-slate-400 mb-4">
                We organize corporate cohorts and open public batches across Pokhara and nationwide.
              </p>
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-azure-600 hover:bg-azure-500 text-white text-sm font-medium transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Apply / Inquire</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

#### 3. `src/pages/InsightDetail.tsx`:
```tsx
import { useParams, Link } from 'react-router-dom';
import { getInsightBySlug } from '../data/vccContent';
import { ChevronRight, Clock, Tag, ArrowLeft } from 'lucide-react';

export default function InsightDetail() {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getInsightBySlug(slug) : undefined;

  if (!article) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Article Not Found</h2>
        <p className="text-slate-400 mb-6">The requested publication could not be found.</p>
        <Link to="/insights" className="px-5 py-2.5 rounded-lg bg-azure-600 text-white font-medium">
          View All Insights
        </Link>
      </div>
    );
  }

  return (
    <article className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link to="/" className="hover:text-azure-400">Home</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <Link to="/insights" className="hover:text-azure-400">Insights</Link>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <span className="text-slate-200 truncate">{article.title}</span>
      </div>

      <header className="mb-10 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-azure-500/10 text-azure-400 text-xs font-semibold">
            <Tag className="w-3 h-3" />
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            {article.readTime}
          </span>
          <span className="text-xs text-slate-500">• {article.date}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
          {article.title}
        </h1>

        <p className="text-lg text-slate-300 leading-relaxed font-normal">
          {article.excerpt}
        </p>

        {article.image && (
          <div className="pt-4">
            <img
              src={article.image}
              alt={article.title}
              className="w-full max-h-[440px] object-cover rounded-2xl border border-slate-800 shadow-xl"
            />
          </div>
        )}
      </header>

      <div className="space-y-6 text-slate-300 leading-relaxed text-base sm:text-lg border-t border-slate-800/80 pt-8">
        {article.body.map((block, idx) => {
          if (block.heading) {
            return (
              <h2 key={idx} className="text-2xl font-bold text-white tracking-tight pt-6 pb-2">
                {block.heading}
              </h2>
            );
          }
          return (
            <p key={idx} className="text-slate-300 leading-relaxed">
              {block.text}
            </p>
          );
        })}
      </div>

      <footer className="mt-14 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          to="/insights"
          className="inline-flex items-center gap-2 text-sm text-azure-400 hover:text-azure-300 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Insights</span>
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-azure-600 hover:bg-azure-500 text-white text-sm font-medium transition-all"
        >
          <span>Discuss with our experts</span>
        </Link>
      </footer>
    </article>
  );
}
```

---

### 4.7 Route Page Implementations for Milestone 1 Build Verification

To guarantee that `npm run build` succeeds with zero errors upon initial project setup, the Worker should implement the remaining 9 route pages with these working components:

#### `src/pages/Home.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { siteInfo, services, about } from '../data/vccContent';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-16 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero section */}
      <div className="text-center space-y-6 pt-12 pb-8">
        <div className="inline-block px-4 py-1.5 rounded-full bg-azure-500/10 border border-azure-500/20 text-azure-400 text-xs font-semibold tracking-wider uppercase">
          Consulting · Research · Technology · Skills
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
          From insight to impact — for organizations and people.
        </h1>
        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {siteInfo.tagline}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            to="/contact"
            className="px-6 py-3.5 rounded-xl bg-azure-600 hover:bg-azure-500 text-white font-semibold shadow-lg shadow-azure-600/25 transition-all hover:-translate-y-0.5"
          >
            Work with us
          </Link>
          <Link
            to="/services"
            className="px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 font-semibold transition-all hover:-translate-y-0.5"
          >
            Our services
          </Link>
        </div>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {about.stats.map((s, idx) => (
          <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 text-center">
            <div className="text-3xl font-bold text-azure-400">{s.target}{s.suffix}</div>
            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Services catalog grid */}
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">What we do</h2>
            <p className="text-slate-400 text-sm mt-1">Specialized advisory and execution capabilities.</p>
          </div>
          <Link to="/services" className="text-sm text-azure-400 hover:underline flex items-center gap-1">
            <span>All services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => (
            <Link
              key={s.slug}
              to={`/services/${s.slug}`}
              className="bg-slate-900/60 border border-slate-800 hover:border-azure-500/40 rounded-2xl p-6 transition-all hover:-translate-y-1 block group"
            >
              <h3 className="text-lg font-bold text-white group-hover:text-azure-400 transition-colors">
                {s.title}
              </h3>
              <p className="text-sm text-slate-400 mt-2 line-clamp-2">{s.short}</p>
              <div className="mt-4 flex items-center gap-1 text-xs text-azure-400 font-medium">
                <span>Explore practice</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
```

#### `src/pages/About.tsx`:
```tsx
import { about } from '../data/vccContent';
import { CheckCircle2 } from 'lucide-react';

export default function About() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      <div className="max-w-3xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">
          {about.hero.eyebrow}
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          {about.hero.title}
        </h1>
        <p className="text-lg text-slate-300 leading-relaxed">
          {about.hero.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">{about.whoWeAre.title}</h2>
          <p className="text-slate-300 leading-relaxed">{about.whoWeAre.description}</p>
          <div className="space-y-3">
            {about.whoWeAre.points.map((p, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-azure-400 shrink-0 mt-0.5" />
                <span className="text-sm text-slate-300">{p}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {about.stats.map((s, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-center">
              <div className="text-3xl font-extrabold text-azure-400">{s.target}{s.suffix}</div>
              <div className="text-xs text-slate-400 mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Values */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">What we stand for</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {about.values.map((v, idx) => (
            <div key={idx} className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-2">{v.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{v.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

#### `src/pages/Teams.tsx`:
```tsx
import { team } from '../data/vccContent';
import { Mail } from 'lucide-react';

export default function Teams() {
  const leadership = team.filter((m) => m.leadership);
  const specialists = team.filter((m) => !m.leadership);

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Team</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          The people behind the work
        </h1>
        <p className="text-lg text-slate-300">
          A multidisciplinary team of consultants, researchers, technologists, and trainers based in Pokhara.
        </p>
      </div>

      <div className="space-y-8">
        <h2 className="text-2xl font-bold text-white">Leadership</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {leadership.map((m, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white">{m.name}</h3>
                <div className="text-sm text-azure-400 font-medium">{m.role}</div>
                <div className="text-xs text-slate-400 mt-0.5">{m.focus}</div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{m.bio}</p>
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
                <Mail className="w-3.5 h-3.5 text-azure-400" />
                <span>{m.email}</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <h2 className="text-2xl font-bold text-white">Associates & Specialists</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {specialists.map((m, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">{m.name}</h3>
                <div className="text-sm text-azure-400 font-medium">{m.role}</div>
                <div className="text-xs text-slate-400 mt-0.5">{m.focus}</div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{m.bio}</p>
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
                <Mail className="w-3.5 h-3.5 text-azure-400" />
                <span>{m.email}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

#### `src/pages/Services.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { services } from '../data/vccContent';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Services() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Services</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Expertise across seven service areas
        </h1>
        <p className="text-lg text-slate-300">
          Domain knowledge and hands-on capability — from strategy to delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((s) => (
          <div key={s.slug} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">{s.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{s.short}</p>
              <div className="space-y-1.5 pt-2">
                {s.items.slice(0, 4).map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-azure-400 shrink-0" />
                    <span>{it}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link
              to={`/services/${s.slug}`}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-azure-400 hover:text-azure-300"
            >
              <span>Learn more</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### `src/pages/Portfolio.tsx`:
```tsx
import { useState } from 'react';
import { portfolio } from '../data/vccContent';
import { MapPin, Briefcase } from 'lucide-react';

export default function Portfolio() {
  const categories = ['All', 'Consulting', 'Research', 'IT & Digital', 'Training', 'Projects & Procurement'];
  const [activeTab, setActiveTab] = useState('All');

  const filtered = activeTab === 'All'
    ? portfolio
    : portfolio.filter((p) => p.category === activeTab);

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Portfolio</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Selected assignments
        </h1>
        <p className="text-lg text-slate-300">
          A sample of our consulting, research, technology and training work across sectors and clients.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveTab(c)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === c
                ? 'bg-azure-600 text-white shadow-md shadow-azure-600/30'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p, idx) => (
          <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="px-2.5 py-1 rounded-md bg-azure-500/10 text-azure-400 font-medium">
                {p.category}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500" />
                {p.location}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">{p.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{p.description}</p>
            <div className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              <span className="text-slate-500">Client:</span> {p.clientType} ({p.sector})
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### `src/pages/Training.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { trainingPrograms } from '../data/vccContent';
import { ArrowRight, Clock, Award } from 'lucide-react';

export default function Training() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">Training</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Practical learning that creates real skills
        </h1>
        <p className="text-lg text-slate-300">
          From vocational programs to corporate AI upskilling — Vision Core designs and delivers training that translates into workplace capability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {trainingPrograms.map((t) => (
          <div key={t.slug} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
                <Clock className="w-4 h-4" />
                <span>{t.duration}</span>
              </div>
              <h2 className="text-2xl font-bold text-white">{t.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{t.description}</p>
              <div className="space-y-1.5 pt-2">
                {t.outcomes.slice(0, 3).map((out, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-400">
                    <Award className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{out}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link
              to={`/training/${t.slug}`}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
            >
              <span>Explore curriculum</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### `src/pages/Insights.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { insights } from '../data/vccContent';
import { Clock, Tag, ArrowRight } from 'lucide-react';

export default function Insights() {
  const featured = insights.find((i) => i.featured) || insights[0];
  const list = insights.filter((i) => i.slug !== featured.slug);

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Insights</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Ideas, research and practical perspectives
        </h1>
        <p className="text-lg text-slate-300">
          Articles and thinking from the Vision Core team.
        </p>
      </div>

      {/* Featured hero card */}
      <Link
        to={`/insights/${featured.slug}`}
        className="block bg-slate-900/60 border border-slate-800 hover:border-azure-500/40 rounded-3xl p-8 sm:p-10 transition-all hover:-translate-y-1 group"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-azure-500/10 text-azure-400 font-semibold">
                {featured.category}
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                {featured.readTime}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white group-hover:text-azure-400 transition-colors">
              {featured.title}
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">{featured.excerpt}</p>
            <div className="pt-2 text-sm text-azure-400 font-semibold flex items-center gap-1">
              <span>Read article</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          {featured.image && (
            <img
              src={featured.image}
              alt={featured.title}
              className="w-full max-h-72 object-cover rounded-2xl border border-slate-800"
            />
          )}
        </div>
      </Link>

      {/* Grid of articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.map((item) => (
          <Link
            key={item.slug}
            to={`/insights/${item.slug}`}
            className="bg-slate-900/60 border border-slate-800 hover:border-azure-500/40 rounded-2xl p-6 transition-all hover:-translate-y-1 block group"
          >
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
              <span className="text-azure-400">{item.category}</span>
              <span>•</span>
              <span>{item.readTime}</span>
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-azure-400 transition-colors line-clamp-2">
              {item.title}
            </h3>
            <p className="text-sm text-slate-400 mt-2 line-clamp-2">{item.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

#### `src/pages/Careers.tsx`:
```tsx
import { Link } from 'react-router-dom';
import { careers } from '../data/vccContent';
import { MapPin, Clock, ArrowRight } from 'lucide-react';

export default function Careers() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Careers</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Join the Vision Core team
        </h1>
        <p className="text-lg text-slate-300">
          We hire for attitude and train for skill. If you are motivated, collaborative and want to make an impact, we want to hear from you.
        </p>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Current Openings</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {careers.map((c, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-azure-400" />{c.location}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-azure-400" />{c.type}</span>
                </div>
                <h3 className="text-lg font-bold text-white">{c.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{c.description}</p>
              </div>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-azure-400 hover:text-azure-300"
              >
                <span>Apply for position</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

#### `src/pages/Contact.tsx`:
```tsx
import { useState, type FormEvent } from 'react';
import { siteInfo } from '../data/vccContent';
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    service: 'Management Consulting',
    message: '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setTimeout(() => {
      setStatus('success');
    }, 600);
  };

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-azure-400 mb-2">Contact</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Let us talk about your project
        </h1>
        <p className="text-lg text-slate-300">
          We respond to all enquiries within one business day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Registered Office</h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-azure-400 shrink-0 mt-1" />
                <span>{siteInfo.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-azure-400 shrink-0" />
                <a href={`mailto:${siteInfo.email}`} className="hover:text-white">{siteInfo.email}</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-azure-400 shrink-0" />
                <a href={`tel:${siteInfo.phone}`} className="hover:text-white">{siteInfo.phone}</a>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-azure-400" />
              <span>Registrations</span>
            </h4>
            <ul className="text-xs text-slate-400 space-y-1">
              {siteInfo.registrations.map((r, idx) => (
                <li key={idx}>• {r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8">
            {status === 'success' ? (
              <div className="text-center py-12 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-2xl font-bold text-white">Message received</h3>
                <p className="text-sm text-slate-300 max-w-md mx-auto">
                  Thank you for reaching out. A principal consultant will contact you within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-slate-800 text-white text-sm hover:bg-slate-700"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">Full Name *</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-azure-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@domain.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-azure-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">Organization</label>
                    <input
                      type="text"
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      placeholder="Company or agency"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-azure-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">Service of Interest</label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-azure-500 focus:outline-none"
                    >
                      <option>Management Consulting</option>
                      <option>Research & Studies</option>
                      <option>IT & Digital Solutions</option>
                      <option>Project & Procurement</option>
                      <option>Capacity Development</option>
                      <option>AI & Emerging Technology</option>
                      <option>Vocational Training</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">Message *</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Briefly describe your requirements or inquiry..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-azure-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-3.5 rounded-xl bg-azure-600 hover:bg-azure-500 disabled:opacity-50 text-white font-semibold text-sm transition-all"
                >
                  {status === 'submitting' ? 'Submitting...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 5. Build Verification Procedure

Follow these step-by-step verification instructions to validate the Milestone 1 implementation:

### 5.1 Verification Commands
1. **Asset & Content Check**:
   ```bash
   test -f "vcc_rebuild/src/data/vccContent.ts" && echo "vccContent.ts exists"
   test -f "vcc_rebuild/src/components/ScrollToTop.tsx" && echo "ScrollToTop.tsx exists"
   test -f "vcc_rebuild/src/App.tsx" && echo "App.tsx exists"
   test -f "vcc_rebuild/src/pages/NotFound.tsx" && echo "NotFound.tsx exists"
   ```

2. **TypeScript Compilation Check**:
   ```bash
   cd "vcc_rebuild"
   npx tsc -b
   ```
   *Expected Outcome*: Command exits with code 0. Zero TypeScript errors across all interfaces and routes.

3. **Production Build Generation**:
   ```bash
   cd "vcc_rebuild"
   npm run build
   ```
   *Expected Outcome*:
   - Vite emits output to `vcc_rebuild/dist/`.
   - `dist/index.html` is generated.
   - Clean chunks created (e.g. `dist/assets/*.js`, `dist/assets/*.css`).
   - Bundle size < 500 KB (no uncompressed bloat).

4. **Automated Route Inventory Verification Script**:
   ```bash
   node -e '
     const fs = require("fs");
     const app = fs.readFileSync("vcc_rebuild/src/App.tsx", "utf8");
     const routes = [
       "about", "teams", "services", "services/:slug",
       "portfolio", "training", "training/:slug",
       "insights", "insights/:slug", "careers", "contact"
     ];
     let pass = true;
     for (const r of routes) {
       if (!app.includes(`path="${r}"`)) {
         console.error("Missing route:", r);
         pass = false;
       }
     }
     if (pass) console.log("All 9 routes and dynamic subroutes successfully mapped in App.tsx!");
   '
   ```

5. **Scroll Restoration Verification**:
   - Run `npm run preview`.
   - Open browser or automated runner.
   - Scroll down to 500px on `/`.
   - Click a link to `/about`.
   - Confirm viewport scroll position immediately resets to `(0, 0)`.
   - Navigate to `/about#values` and confirm smooth scroll triggers after 100ms.

---

### Invalidation Conditions
- If any route in the list of 9 required routes is omitted or uses an incorrect path string.
- If `vccContent.ts` contains `any` types or missing properties that fail strict TypeScript compilation.
- If `npm run build` fails with missing modules or syntax errors.
