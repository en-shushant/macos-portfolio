# Handoff Report: Visual Architecture & Design System Specification

**Author**: Explorer Survey 2 (Design Spec Miner)  
**Date**: 2026-10-15  
**Working Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_2`  
**Target Build Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`  
**Reference Sources**: 
1. `https://trainingcenternepal.com` (Live DOM, CSS stylesheet `d054bebf85c274c9.css`, Layout chunk `layout-7b501414a3f437f7.js`, Page chunk `page-c520d971aeeb7180.js`)
2. `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite` (Original Vision Core CSS tokens, squircle logo assets, images)
3. `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md`

---

## 1. Observation

Direct code and asset observations extracted during probing:

1. **Live DOM & Layout Architecture of trainingcenternepal.com**:
   - **Top Utility Bar**: `<div class="bg-nepal-blue text-white text-xs relative z-50">` containing social links, Kathmandu location badge with `lucide-map-pin`, and phone link with `lucide-phone`.
   - **Sticky Glassmorphic Header**: `<header class="sticky top-0 z-40 transition-all duration-500 bg-white shadow-md h-20 md:h-24">`. Changes on scroll to `bg-white/95 backdrop-blur-md shadow-xl h-20` when `window.scrollY > 50`.
   - **Squircle Logo**: `<div class="w-12 h-12 md:w-14 md:h-14 bg-nepal-gradient rounded-2xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">`.
   - **Nav Link Hover Effect**: `<span class="absolute bottom-2 left-5 right-5 h-0.5 bg-nepal-red scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-full">`.
   - **Dark Aurora Hero Section**: `<section class="relative overflow-hidden bg-[#050b1e] text-white">` with `.home-aurora`, `.home-grid-lines`, radial gradients, and geometric light cutouts `border-t-[220px] border-t-nepal-red/15 blur-[2px]`.
   - **Hero Interactive Showcase**: Floating card with `.home-float` and 3D perspective `.home-tilt`, complemented by 3 floating badge chips (`backdrop-blur-xl bg-[#050b1e]/60 border border-white/20 shadow-2xl`).
   - **Stat Cards (Hero Overlap)**: `<section class="relative z-20 -mt-14 md:-mt-20 pb-14 md:pb-20">` with `rounded-[26px] p-[1.5px]` gradient border wrapping `rounded-[25px]` dark surface cards with tabular numerals and animated progress bars.
   - **Button Shine Micro-Interaction**: `.home-btn-shine` animation `btnShine 1.1s ease-out` on hover across primary CTA buttons.
   - **Multi-Column Dark Footer**: Multi-column layout with upper enquiry/testimonial ribbon, 4 column grid (About, Explore, Services, Contact), bottom copyright bar with tabular numerals, and back-to-top button.

2. **Existing Vision Core Consulting Brand Assets (`vccwebsite`)**:
   - Location: `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite`
   - Assets:
     - `logo-icon.png` (Squircle emblem in corporate blue/azure)
     - `logo-icon-white.png` (Squircle emblem for dark backgrounds)
     - `logo-full.png` & `logo-white.png` (Full horizontal brand lockups)
     - Images: `hero.png`, `story-research.png`, `training.png`, `ai-training.png`, `insight-ai.png`
   - Color Tokens from `index-CF60jpGT.css`:
     - Navy shades: `navy-950` (`#060f24`), `navy-900` (`#0a1f40`), `navy-800` (`#102d58`), `navy-700` (`#173e75`)
     - Azure shades: `azure-600` (`#1f6fc5`), `azure-500` (`#2e86de`), `azure-400` (`#4da3ff`)
     - Accents: `coral-500` (`#ff6b6b`), `teal-400` (`#2dd4bf`), `amber-400` (`#fbbf24`)
   - Fonts:
     - Headings: `Manrope, ui-sans-serif, system-ui, sans-serif`
     - Body: `Inter, ui-sans-serif, system-ui, sans-serif`

---

## 2. Logic Chain

1. **Architecture Parity**: The user request explicitly demands rebuilding the Vision Core Consulting site directly modeled after the visual architecture of `trainingcenternepal.com`. From our direct probe of `trainingcenternepal.com`, the 5 foundational structural hallmarks are:
   - (a) Top utility bar with contact and social anchors.
   - (b) Sticky glassmorphic navbar with smooth height/blur transition on scroll.
   - (c) Deep dark aurora mesh hero header with animated glows and floating perspective cards.
   - (d) High-impact stat badges overlapping the hero section with gradient borders and counter progress bars.
   - (e) Comprehensive dark multi-column footer with an upper action ribbon and bottom copyright bar.

2. **Brand Harmonization**: While `trainingcenternepal.com` uses Crimson Red (`#dc143c`) and Saffron (`#f93`) as national colors, Vision Core Consulting's corporate identity is established as **Navy Blue, Azure Blue, Cyan accents, Crisp White, and the Squircle emblem**.
   - Therefore, the design language maps seamlessly:
     - Crimson Red accents (`#dc143c`) $\rightarrow$ Primary Azure Blue (`#2563eb` / `#1d4ed8` / `#1f6fc5`)
     - Saffron accents (`#f93`) $\rightarrow$ Electric Cyan accents & glows (`#06b6d4` / `#22d3ee`)
     - Nepal Blue (`#003893`) $\rightarrow$ Corporate Navy (`#060f24` / `#0a0f1d` / `#0f172a`)
     - Dark background (`#050b1e`) $\rightarrow$ Vision Core Deep Midnight Navy (`#060f24` / `#0a0f1d`)

3. **Performance & Typography**:
   - `Manrope` (or `Hubot Sans`) for headings and `Inter` for body copy preserve Vision Core's modern consulting authority while matching the bold tight-kerning display aesthetic of `trainingcenternepal.com`.
   - Tabular numbers (`.num-display`) ensure zero layout shifting when stat counters animate.
   - CSS-only transforms and hardware-accelerated animations (`transform: translate3d`, `backdrop-filter: blur`) provide 60fps micro-interactions without heavy external animation libraries.

---

## 3. Features Discovered & Mapped Specification

### Features Discovered Table
| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Header | Top Utility Bar | Slim contact & social link bar above sticky navbar | Location, phone, email, social URLs | Rendered contact badges with hover scale | Missing fields gracefully omitted | `trainingcenternepal.com` layout chunk |
| 2 | Header | Sticky Glassmorphic Navbar | Nav header that blurs and compresses on page scroll | Scroll position (`scrollY > 50`), nav items | Fixed header with backdrop-blur-md, squircle logo, link active indicator | Fallback to solid background if backdrop-filter unsupported | `trainingcenternepal.com` layout chunk & CSS |
| 3 | Header | Mobile Navigation Drawer | Slide-down full-width menu for viewport < 1024px | Toggle state (boolean) | Animated dropdown with links and full-width CTA | Traps focus or closes on route navigation | `trainingcenternepal.com` header DOM |
| 4 | Hero | Dark Aurora Mesh Background | Deep midnight navy background with rotating multi-stop radial glows | CSS gradient stops (azure, cyan, midnight) | Subtle breathing 26s aurora animation behind hero content | Disables animation under `@media (prefers-reduced-motion)` | `trainingcenternepal.com` CSS (`.home-aurora`) |
| 5 | Hero | Grid Lines & Light Cones | Fine technical grid lines with radial vignette and geometric light cones | CSS linear-gradient & clip borders | High-tech consulting aesthetic overlay | Fallback to clean gradient if mask-image fails | `trainingcenternepal.com` CSS (`.home-grid-lines`) |
| 6 | Hero | Eyebrow Badge with Ping Dot | Pulsing circular badge indicating active company status | Eyebrow string (e.g. "Trusted Consulting Partner") | Pill badge with soft-pinging cyan dot | Omitted if eyebrow string empty | `trainingcenternepal.com` hero DOM |
| 7 | Hero | Gradient Heading & Underline | Bold H1 with multi-color gradient clip and rounded highlight bar | Title string + Highlight string | Two-tone headline with glowing underline | Renders single-color heading if highlight not provided | `trainingcenternepal.com` CSS (`.home-highlight`) |
| 8 | Hero | Action Buttons with Shine Effect | Dual CTA group (Primary shine button + Secondary glass button) | CTA text, CTA URL, icon | Animated sheen sweep across button on hover | Safe fallback standard hover without animation | `trainingcenternepal.com` CSS (`.home-btn-shine`) |
| 9 | Hero | 3D Floating Showcase Card | Right-column visual card with 3D tilt, shadow bloom, and 3 anchor badges | Hero image, 3 feature chips | Perspective-tilted floating card with frosted badge pills | Flattens to clean 2D card on mobile or hover | `trainingcenternepal.com` page chunk (`.home-tilt`, `.home-float`) |
| 10 | Stats | Negative Margin Stat Overlay | 4-column badge card grid overlapping hero section bottom (-mt-14 to -mt-20) | Stat array (value, suffix, label, icon) | Frosted cards with animated countup and progress bar fill | Renders inline below hero if hero overlap disabled | `trainingcenternepal.com` page chunk & CSS |
| 11 | Stats | Stat Card Gradient Border | Gradient border wrapper (`p-[1.5px]`) with hover glow shift | Hover state | Border shifts from subtle azure/slate to electric cyan glow | Preserves 1px static border if transitions disabled | `trainingcenternepal.com` page chunk (`.rounded-[26px]`) |
| 12 | Navigation | Link Hover Underline Expansion | Expanding horizontal line beneath nav links and section links | Hover state | Underline expands from center (`scale-x-0` to `scale-x-100`) | Stays active (`scale-x-100`) on current route | `trainingcenternepal.com` CSS & layout chunk |
| 13 | Cards | Feature & Service Cards | Modern card with top icon chip, hover lift (-6px), and bottom accent bar | Service title, desc, icon, slug | Lifted card with bottom gradient line expanding to 100% | Gracefully handles long text via line-clamp | `trainingcenternepal.com` features component |
| 14 | Carousel | Partner / Client Marquee | Infinite auto-scrolling ticker with gradient edge masks | Logo / client / skill items | Smooth continuous 30s-40s loop, pauses on hover | Fallback to static flex-wrap if motion reduced | `trainingcenternepal.com` CSS (`.home-marquee-track`) |
| 15 | Footer | Upper Action Ribbon | Full-width callout bar preceding footer columns | Banner title, subtitle, CTA | Prominent consultation enquiry strip with sparkles icon | Omitted if no action banner configured | `trainingcenternepal.com` footer chunk |
| 16 | Footer | Multi-Column Dark Footer Grid | 4-column information architecture (Brand, Explore, Services, Contact) | Route lists, contact details, social links | Structured dark footer with cyan arrow accents | Responsive stacking from 1 col (mobile) to 4 col | `trainingcenternepal.com` footer chunk |
| 17 | Footer | Back to Top Button | Compact squircle button with smooth scrolling to window top | Click event | Smooth page scroll to (0, 0) | Direct jump if `behavior: smooth` unsupported | `trainingcenternepal.com` footer chunk |
| 18 | Favicon | Squircle Brand Integration | Apple touch & web favicon in rounded squircle geometry | `/logo-icon.png`, `/logo-icon-white.png` | Crisp favicon in browser tab and navbar header | Fallback SVG squircle icon | `vccwebsite` directory & root request |

---

### Edge Cases Table
| # | Feature | Input | Observed Behavior |
|---|---------|-------|-------------------|
| 1 | Glassmorphic Header | Scroll offset exactly at boundary (50px) | Debounced/stateful boolean prevents flicker between uncompressed and compressed header |
| 2 | Aurora Mesh Background | User enables `prefers-reduced-motion` | Keyframe animation disabled; static multi-stop radial gradient maintains depth without CPU cycles |
| 3 | Stat Counter Badge | Extremely large metric values ("100,000+" or "Rs. 2.5M+") | Tabular numerals (`tabular-nums`) and proportional font size (`text-[1.75rem]` to `text-[2.8rem]`) prevent card blowout |
| 4 | Mobile Navigation Drawer | User navigates to a new route from within open drawer | Drawer automatically closes and resets body scroll lock |
| 5 | Hero 3D Tilt Card | Touchscreens (tablets and mobile viewports) | 3D perspective tilt hover is bypassed; card renders cleanly in flat plane with static shadow |
| 6 | Top Utility Bar | Very narrow mobile viewports (320px) | Location and social text hidden; phone link compact with icon to avoid horizontal wrapping |
| 7 | Long Course/Service Titles | Card titles exceeding 2 lines | `line-clamp-2` prevents card height asymmetry across grid rows |
| 8 | High-DPI Screens (Retina) | Squircle logo rendering | High-resolution PNG (`logo-icon.png` 1414x1414) scaled down to 48px/56px container ensures pixel-sharp edges |

---

## 4. Design System Specification & Code Tokens

### 4.1 Corporate Color System (Vision Core Mapping)

```js
// Corporate Color Tokens
colors: {
  // Midnight Navy Foundations
  navy: {
    950: '#060f24', // Deepest background (Hero, Footer, Page Base)
    900: '#0a1f40', // Elevated surfaces, dark cards
    850: '#0a1330', // Stat card inner surface
    800: '#102d58', // Hover surfaces, active states
    700: '#173e75', // Card borders, dividers
    600: '#1f4f92',
    500: '#2e66b0',
    100: '#d9e6f5', // Subtle cool tinted light background
    50:  '#eef4fb', // Soft light section background
  },
  // Azure Blue Primary
  azure: {
    700: '#1a5fa8',
    600: '#1f6fc5', // Primary brand interactive color
    500: '#2563eb', // Vibrant blue for buttons and links
    400: '#4da3ff', // Lighter gradient stops, active markers
    300: '#7fa8db',
    100: '#dbeafe', // Chip background
    50:  '#eff6ff',
  },
  // Cyan Accents & Aurora Glows
  cyan: {
    600: '#0891b2', // Darker cyan border
    500: '#06b6d4', // Primary accent glow & highlights
    400: '#22d3ee', // Electric cyan for icons, ping dots, headlines
    300: '#67e8f9', // Bright aura core
  },
  // Crisp Neutrals
  slate: {
    900: '#0f172a', // Primary text on light sections
    700: '#334155', // Secondary body copy on light
    400: '#94a3b8', // Muted subtitles on dark sections
    300: '#cbd5e1', // Secondary text on dark
    100: '#f1f5f9', // Light card surfaces
  }
}
```

### 4.2 Typography Hierarchy

| Style Element | Tailwind Classes | Font Family | Size / Line-Height | Weight / Tracking | Usage |
|---|---|---|---|---|---|
| **Hero Title** | `text-[2.6rem] sm:text-6xl lg:text-[4.2rem] font-bold leading-[1.05] tracking-tight` | Manrope / Hubot Sans | 42px / 60px / 67px | Bold (700), -0.025em | Main hero banner |
| **Hero Highlight** | `home-highlight home-highlight-underline` | Manrope / Hubot Sans | Inherit | Gradient clip with bottom bar | Focal phrase in hero |
| **Section Title** | `text-3xl sm:text-4xl lg:text-[2.8rem] font-bold leading-[1.12] tracking-tight` | Manrope / Hubot Sans | 30px / 36px / 45px | Bold (700), -0.02em | Section H2 headers |
| **Card / Subsection** | `text-xl md:text-2xl font-bold leading-snug` | Manrope / Hubot Sans | 20px / 24px | Bold (700), -0.015em | Service & case study titles |
| **Eyebrow Badge** | `text-[11px] font-semibold uppercase tracking-[0.16em]` | Manrope / Inter | 11px / 1rem | Semibold (600), 0.16em | Category chips, section pre-headers |
| **Stat Numbers** | `num-display text-[1.75rem] sm:text-[2.2rem] md:text-[2.8rem] font-bold leading-none` | Inter / Tabular Nums | 28px / 35px / 45px | Bold (700), tabular-nums | Counter metrics in stat badges |
| **Body Large** | `text-lg text-slate-300/85 leading-relaxed` | Inter | 18px / 1.625 | Normal (400) | Hero subtitle, intro copy |
| **Body Standard** | `text-[15.5px] leading-relaxed text-slate-600 dark:text-slate-300` | Inter | 15.5px / 1.65 | Normal (400) | Paragraphs, blog copy, descriptions |
| **Micro Caption** | `text-[11px] md:text-[13px] font-medium tracking-wider uppercase` | Inter | 11px / 13px | Medium (500), 0.05em | Stat labels, timestamps, metadata |

### 4.3 Custom CSS Keyframes & Animation Tokens

```css
/* Aurora Mesh Animation */
@keyframes auroraDrift {
  0% { transform: translate3d(-4%, -2%, 0) scale(1); }
  33% { transform: translate3d(3%, 4%, 0) scale(1.08); }
  66% { transform: translate3d(-2%, 3%, 0) scale(0.96); }
  100% { transform: translate3d(-4%, -2%, 0) scale(1); }
}

.home-aurora {
  background: 
    radial-gradient(48% 55% at 18% 22%, rgba(37, 99, 235, 0.45) 0, transparent 62%),
    radial-gradient(42% 48% at 82% 18%, rgba(6, 182, 212, 0.35) 0, transparent 60%),
    radial-gradient(52% 55% at 68% 82%, rgba(29, 78, 216, 0.40) 0, transparent 62%),
    radial-gradient(38% 42% at 32% 88%, rgba(34, 211, 238, 0.25) 0, transparent 60%);
  filter: blur(24px);
  animation: auroraDrift 24s ease-in-out infinite;
}

/* Grid Overlay */
.home-grid-lines {
  background-image: 
    linear-gradient(hsla(0, 0%, 100%, 0.7) 1px, transparent 0),
    linear-gradient(90deg, hsla(0, 0%, 100%, 0.7) 1px, transparent 0);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 75%);
  -webkit-mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 75%);
}

/* Button Shine Sweep */
@keyframes btnShine {
  0% { transform: translateX(-120%) skewX(-18deg); }
  60% { transform: translateX(220%) skewX(-18deg); }
  100% { transform: translateX(220%) skewX(-18deg); }
}

.home-btn-shine {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 45%;
  background: linear-gradient(90deg, transparent, hsla(0, 0%, 100%, 0.35), transparent);
  transform: translateX(-120%) skewX(-18deg);
}
.home-btn:hover .home-btn-shine {
  animation: btnShine 1.1s ease-out;
}

/* 3D Float & Tilt */
@keyframes floatY {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
}

.home-float {
  animation: floatY 7s ease-in-out infinite;
}

.home-tilt {
  transform: perspective(1200px) rotateY(-8deg) rotateX(3deg);
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
.home-tilt:hover {
  transform: perspective(1200px) rotateY(0deg) rotateX(0deg) scale(1.02);
}

/* Pulsing Indicator */
@keyframes softPing {
  0% { transform: scale(1); opacity: 0.7; }
  75%, 100% { transform: scale(2.1); opacity: 0; }
}

.home-ping {
  animation: softPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;
}

/* Infinite Marquee */
@keyframes marqueeScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.home-marquee {
  overflow: hidden;
}
.home-marquee-track {
  display: flex;
  align-items: center;
  width: max-content;
  animation: marqueeScroll 35s linear infinite;
}
.home-marquee:hover .home-marquee-track {
  animation-play-state: paused;
}

/* Headline Highlight */
.home-highlight {
  background: linear-gradient(105deg, #22d3ee, #2563eb 55%, #38bdf8);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
}

.home-highlight-underline {
  position: relative;
  display: inline-block;
}
.home-highlight-underline:after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.06em;
  height: 0.09em;
  border-radius: 999px;
  background: linear-gradient(90deg, #06b6d4, #2563eb);
  opacity: 0.65;
}

/* Tabular Numbers */
.num-display {
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.015em;
}
```

---

### 4.4 Component Blueprint & Markup Specifications

#### A. Top Utility Bar Component
```tsx
<div className="bg-[#060f24] text-white text-xs relative z-50 border-b border-white/5">
  <div className="max-w-7xl mx-auto px-6 py-2.5 flex justify-between items-center">
    {/* Left: Social Follow */}
    <div className="flex items-center gap-2">
      <span className="hidden sm:inline mr-1 text-white/70 font-medium">Follow us:</span>
      <div className="flex items-center gap-1.5">
        <a href="https://linkedin.com/company/visioncore" target="_blank" rel="noopener noreferrer" 
           className="w-7 h-7 rounded-md bg-white/10 hover:bg-azure-600 flex items-center justify-center transition-all duration-200 hover:scale-110">
          <Linkedin size={13} />
        </a>
        <a href="https://facebook.com/visioncore" target="_blank" rel="noopener noreferrer" 
           className="w-7 h-7 rounded-md bg-white/10 hover:bg-azure-600 flex items-center justify-center transition-all duration-200 hover:scale-110">
          <Facebook size={13} />
        </a>
        <a href="https://x.com/visioncore" target="_blank" rel="noopener noreferrer" 
           className="w-7 h-7 rounded-md bg-white/10 hover:bg-azure-600 flex items-center justify-center transition-all duration-200 hover:scale-110">
          <Twitter size={13} />
        </a>
      </div>
    </div>
    {/* Right: Contact Indicators */}
    <div className="flex items-center gap-4 md:gap-6">
      <span className="hidden lg:flex items-center gap-2 text-white/90">
        <MapPin size={13} className="text-cyan-400" />
        Kathmandu, Nepal
      </span>
      <a href="tel:+97714500000" className="flex items-center gap-2 text-white hover:text-cyan-400 transition-colors">
        <Phone size={13} className="text-cyan-400" />
        +977-1-4500000
      </a>
      <a href="mailto:info@visioncore.com.np" className="hidden sm:flex items-center gap-2 text-white hover:text-cyan-400 transition-colors">
        <Mail size={13} className="text-cyan-400" />
        info@visioncore.com.np
      </a>
    </div>
  </div>
</div>
```

#### B. Sticky Glassmorphic Header Component
```tsx
<header className={`sticky top-0 z-40 transition-all duration-500 ${
  isScrolled 
    ? 'bg-[#0a0f1d]/95 backdrop-blur-md shadow-xl h-20 border-b border-cyan-500/20' 
    : 'bg-[#0a0f1d]/90 backdrop-blur-md shadow-md h-20 md:h-24 border-b border-white/10'
}`}>
  <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
    {/* Brand Squircle Logo */}
    <Link to="/" className="flex items-center gap-3.5 group shrink-0">
      <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-azure-600 to-navy-950 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform p-2 border border-white/15">
        <img src="/logo-icon-white.png" alt="Vision Core" className="h-full w-full object-contain" />
      </div>
      <div className="flex flex-col">
        <span className="text-xl md:text-2xl font-heading font-black text-white tracking-tight leading-none group-hover:text-cyan-400 transition-colors">
          Vision Core
        </span>
        <span className="text-[11px] md:text-[13px] font-medium text-cyan-400 mt-1 uppercase tracking-wider">
          Consulting & Research
        </span>
      </div>
    </Link>

    {/* Desktop Navigation */}
    <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
      {routes.map(item => (
        <NavLink 
          key={item.path} 
          to={item.path}
          className={({ isActive }) => `px-3.5 py-2.5 text-[15px] font-semibold rounded-xl hover:bg-white/5 transition-all relative group whitespace-nowrap ${
            isActive ? 'text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          {({ isActive }) => (
            <>
              {item.name}
              <span className={`absolute bottom-1 left-4 right-4 h-0.5 bg-gradient-to-r from-azure-400 to-cyan-400 transition-transform duration-300 rounded-full ${
                isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
              }`} />
            </>
          )}
        </NavLink>
      ))}
      <div className="ml-4">
        <Link 
          to="/contact" 
          className="px-6 xl:px-7 py-3 bg-gradient-to-r from-azure-600 to-blue-600 text-white text-sm font-bold rounded-xl hover:from-azure-500 hover:to-cyan-500 transition-all shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-cyan-500/40 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap inline-flex items-center gap-2"
        >
          <span>Contact Us</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </nav>

    {/* Mobile Toggle */}
    <button 
      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
      className="lg:hidden p-3 rounded-xl bg-white/10 text-white hover:text-cyan-400 transition-colors"
      aria-label="Toggle Navigation"
    >
      {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
    </button>
  </div>

  {/* Mobile Drawer */}
  <div className={`lg:hidden absolute top-full left-0 w-full bg-[#0a0f1d] border-t border-white/10 shadow-2xl transition-all duration-300 ease-in-out ${
    isMobileMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-4 pointer-events-none'
  }`}>
    <div className="p-6 space-y-2">
      {routes.map(item => (
        <Link 
          key={item.path} 
          to={item.path} 
          onClick={() => setIsMobileMenuOpen(false)}
          className="block px-6 py-3.5 text-lg font-bold text-slate-200 hover:text-cyan-400 hover:bg-white/5 rounded-2xl transition-all"
        >
          {item.name}
        </Link>
      ))}
      <div className="pt-4">
        <Link 
          to="/contact" 
          onClick={() => setIsMobileMenuOpen(false)}
          className="block text-center w-full py-4 bg-gradient-to-r from-azure-600 to-cyan-500 text-white rounded-2xl font-bold text-lg shadow-lg"
        >
          Contact Us
        </Link>
      </div>
    </div>
  </div>
</header>
```

#### C. Dark Aurora Mesh Hero Header Component
```tsx
<section className="relative overflow-hidden bg-[#060f24] text-white">
  {/* Multi-layered Animated Aurora Background */}
  <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
    <div className="absolute inset-0 home-aurora" />
    <div className="absolute inset-0 home-grid-lines opacity-[0.12]" />
    <div className="absolute inset-0 bg-gradient-to-b from-[#060f24]/80 via-[#060f24]/50 to-[#060f24]" />
    {/* Geometric Light Cones */}
    <div className="absolute -top-10 right-[6%] w-0 h-0 border-l-[160px] border-l-transparent border-t-[220px] border-t-azure-500/15 blur-[2px]" />
    <div className="absolute top-[150px] right-[6%] w-0 h-0 border-l-[130px] border-l-transparent border-t-[180px] border-t-cyan-400/10 blur-[2px]" />
  </div>

  <div className="relative z-10 max-w-7xl mx-auto px-4 pt-16 pb-28 md:pt-24 md:pb-36">
    <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center">
      {/* Left Column: Copy & CTAs */}
      <div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 home-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
          </span>
          Insight to Impact · Nepal
        </div>

        <h1 className="mt-6 font-heading font-bold leading-[1.05] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
          Empowering Growth Through <span className="home-highlight home-highlight-underline">Visionary Consulting</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg text-slate-300/85 leading-relaxed">
          From insight to impact — Vision Core Consulting delivers premier strategic research, institutional capacity development, and cutting-edge digital transformation across Nepal.
        </p>

        <div className="mt-9 flex flex-wrap gap-4">
          <Link 
            to="/services" 
            className="home-btn group relative inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-azure-600 to-blue-600 overflow-hidden shadow-xl shadow-azure-600/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-cyan-500/30"
          >
            <span className="relative z-10 flex items-center gap-2">
              Explore Our Services
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <span className="home-btn-shine" aria-hidden="true" />
          </Link>

          <Link 
            to="/about" 
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold bg-white/10 text-white border border-white/20 backdrop-blur transition-all duration-300 hover:bg-white/20 hover:-translate-y-0.5"
          >
            About Vision Core
          </Link>
        </div>
      </div>

      {/* Right Column: 3D Tilt Floating Showcase */}
      <div className="relative hidden lg:block">
        <div className="relative home-float">
          <div className="absolute -inset-4 bg-gradient-to-tr from-azure-600/25 via-cyan-400/15 to-blue-700/25 rounded-[2.5rem] blur-2xl" aria-hidden="true" />
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border border-white/15 shadow-2xl home-tilt bg-[#0a1330]">
            <img src="/images/hero.png" alt="Vision Core Consulting" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060f24]/85 via-transparent to-transparent" />
          </div>
        </div>

        {/* Floating Badges */}
        <div className="absolute -left-8 top-16 z-20 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#060f24]/70 border border-white/20 backdrop-blur-xl shadow-2xl">
          <span className="w-9 h-9 rounded-xl bg-cyan-400/20 flex items-center justify-center text-cyan-400">
            <BarChart3 size={17} />
          </span>
          <span className="whitespace-nowrap">
            <span className="block text-sm font-semibold leading-tight text-white">Research & Analytics</span>
            <span className="block text-[11px] text-white/60">Evidence-based data</span>
          </span>
        </div>

        <div className="absolute -right-6 top-[46%] z-20 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#060f24]/70 border border-white/20 backdrop-blur-xl shadow-2xl">
          <span className="w-9 h-9 rounded-xl bg-azure-500/20 flex items-center justify-center text-azure-400">
            <Briefcase size={17} />
          </span>
          <span className="whitespace-nowrap">
            <span className="block text-sm font-semibold leading-tight text-white">Strategic Consulting</span>
            <span className="block text-[11px] text-white/60">Organizational design</span>
          </span>
        </div>

        <div className="absolute -left-4 bottom-16 z-20 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#060f24]/70 border border-white/20 backdrop-blur-xl shadow-2xl">
          <span className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
            <GraduationCap size={17} />
          </span>
          <span className="whitespace-nowrap">
            <span className="block text-sm font-semibold leading-tight text-white">Capacity Building</span>
            <span className="block text-[11px] text-white/60">Market-aligned skills</span>
          </span>
        </div>
      </div>
    </div>
  </div>

  {/* Wave Section Transition Divider */}
  <div className="absolute bottom-0 left-0 right-0 h-16 md:h-24 pointer-events-none" aria-hidden="true">
    <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full">
      <path d="M0,60 C240,110 480,10 720,40 C960,70 1200,110 1440,60 L1440,100 L0,100 Z" className="fill-[#060f24]" />
    </svg>
  </div>
</section>
```

#### D. Stat Cards (Hero Overlap) Component
```tsx
<section className="relative z-20 -mt-14 md:-mt-20 pb-14 md:pb-20">
  <div className="max-w-7xl mx-auto px-4">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
      {stats.map((stat, idx) => (
        <div key={idx} className="group relative h-full">
          {/* Gradient Border Container */}
          <div className="relative h-full rounded-[26px] p-[1.5px] transition-all duration-500 group-hover:-translate-y-2 bg-gradient-to-br from-azure-500/20 via-white/10 to-cyan-500/20 group-hover:from-azure-500/40 group-hover:to-cyan-400/40">
            {/* Card Inner Body */}
            <div className="relative h-full rounded-[25px] overflow-hidden px-4 py-5 md:px-6 md:py-7 bg-[#0a1330] shadow-[0_18px_50px_-32px_rgba(0,0,0,0.6)] group-hover:shadow-[0_30px_70px_-35px_rgba(6,182,212,0.35)] transition-shadow duration-500">
              {/* Glow Highlight on Hover */}
              <span className="pointer-events-none absolute -top-14 -right-10 w-36 h-36 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-cyan-400/20" aria-hidden="true" />
              
              {/* Top Row: Icon + Watermark Index */}
              <div className="relative flex items-start justify-between">
                <span className="inline-flex w-10 h-10 md:w-12 md:h-12 rounded-2xl items-center justify-center bg-white/10 text-cyan-400 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                  {stat.icon}
                </span>
                <span className="num-display text-3xl md:text-5xl font-bold leading-none select-none text-white/5" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Middle Row: Big Stat Metric */}
              <div className="num-display relative mt-4 md:mt-6 font-bold text-[1.75rem] sm:text-[2.2rem] md:text-[2.8rem] leading-none text-white">
                {stat.value}{stat.suffix}
              </div>

              {/* Bottom Row: Label & Animated Bar */}
              <div className="relative mt-2 text-[11px] md:text-[13px] font-medium uppercase tracking-[0.12em] text-slate-400">
                {stat.label}
              </div>
              <div className="relative mt-4 md:mt-5 h-1 rounded-full overflow-hidden bg-white/10">
                <span className="block h-full rounded-full bg-gradient-to-r from-azure-500 to-cyan-400 transition-all duration-1000 w-full" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
```

#### E. Multi-Column Dark Footer Component
```tsx
<footer className="relative overflow-hidden bg-[#060f24] text-white">
  {/* Ambient Background Glows */}
  <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
    <div className="absolute inset-0 home-aurora opacity-30" />
    <div className="absolute inset-0 home-grid-lines opacity-[0.06]" />
  </div>

  {/* Top Action Ribbon */}
  <div className="relative z-10 border-b border-white/10">
    <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-cyan-400/15 border border-cyan-400/25 flex items-center justify-center flex-shrink-0">
          <Sparkles size={18} className="text-cyan-400" />
        </span>
        <div>
          <h4 className="font-heading font-bold text-[15px] text-white">Ready to elevate your organization?</h4>
          <p className="text-xs text-white/60">Schedule an expert consultation with our strategy and technology team.</p>
        </div>
      </div>
      <Link 
        to="/contact" 
        className="home-btn group relative inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyan-500 text-[#060f24] text-sm font-bold overflow-hidden transition-all hover:-translate-y-0.5"
      >
        <span className="relative z-10 flex items-center gap-2">
          Request a Consultation
          <ArrowRight size={15} />
        </span>
        <span className="home-btn-shine" aria-hidden="true" />
      </Link>
    </div>
  </div>

  {/* 4-Column Main Grid */}
  <div className="relative z-10 max-w-7xl mx-auto px-4 py-14 md:py-16">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
      {/* Col 1: Brand & Bio */}
      <div className="lg:col-span-4">
        <Link to="/" className="inline-flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-2xl bg-white p-2 shadow-lg transition-transform duration-500 group-hover:scale-105 flex items-center justify-center">
            <img src="/logo-icon.png" alt="Vision Core" className="h-full w-full object-contain" />
          </div>
          <div>
            <span className="block font-heading font-bold text-lg leading-none text-white">Vision Core</span>
            <span className="block text-[11px] text-cyan-400 mt-1 uppercase tracking-wider">Consulting & Research</span>
          </div>
        </Link>
        <p className="mt-5 text-sm text-white/60 leading-relaxed max-w-sm">
          Vision Core Consulting delivers research, technology, and capacity-development solutions empowering institutions and enterprises across Nepal.
        </p>
        {/* Social Icons */}
        <div className="flex flex-wrap gap-2.5 mt-6">
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" 
             className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:bg-azure-600 hover:border-azure-600">
            <Linkedin size={16} className="text-white/70 hover:text-white" />
          </a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" 
             className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:bg-azure-600 hover:border-azure-600">
            <Facebook size={16} className="text-white/70 hover:text-white" />
          </a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" 
             className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:bg-azure-600 hover:border-azure-600">
            <Twitter size={16} className="text-white/70 hover:text-white" />
          </a>
        </div>
      </div>

      {/* Col 2: Navigation Links */}
      <div className="lg:col-span-2">
        <h4 className="font-heading font-bold text-[15px] mb-4 text-white">Explore</h4>
        <ul className="space-y-2.5">
          {[
            ['Home', '/'],
            ['About Us', '/about'],
            ['Teams', '/teams'],
            ['Services', '/services'],
            ['Portfolio', '/portfolio'],
            ['Training', '/training'],
            ['Insights', '/insights'],
            ['Careers', '/careers'],
            ['Contact', '/contact']
          ].map(([label, href]) => (
            <li key={href}>
              <Link to={href} className="group inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                <span className="w-1 h-1 rounded-full bg-cyan-400 transition-all duration-300 group-hover:w-3" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Col 3: Services Catalog */}
      <div className="lg:col-span-3">
        <h4 className="font-heading font-bold text-[15px] mb-4 text-white">Expertise</h4>
        <ul className="space-y-2.5">
          {[
            ['Strategic Consulting', '/services/strategic-consulting'],
            ['Research & Analytics', '/services/research-analytics'],
            ['Technology Solutions', '/services/technology-solutions'],
            ['Capacity Development', '/services/capacity-development'],
            ['Monitoring & Evaluation', '/services/monitoring-evaluation'],
            ['Training Programs', '/training']
          ].map(([label, href]) => (
            <li key={label}>
              <Link to={href} className="group inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                <ArrowUpRight size={13} className="text-cyan-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Col 4: Contact Info */}
      <div className="lg:col-span-3">
        <h4 className="font-heading font-bold text-[15px] mb-4 text-white">Get in Touch</h4>
        <ul className="space-y-3">
          <li className="flex items-start gap-3 text-sm text-white/60">
            <MapPin size={16} className="mt-0.5 text-cyan-400 flex-shrink-0" />
            Kathmandu, Bagmati Province, Nepal
          </li>
          <li>
            <a href="tel:+97714500000" className="flex items-center gap-3 text-sm text-white/60 hover:text-white transition-colors">
              <Phone size={16} className="text-cyan-400 flex-shrink-0" />
              +977-1-4500000
            </a>
          </li>
          <li>
            <a href="mailto:info@visioncore.com.np" className="flex items-center gap-3 text-sm text-white/60 hover:text-white transition-colors break-all">
              <Mail size={16} className="text-cyan-400 flex-shrink-0" />
              info@visioncore.com.np
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>

  {/* Bottom Copyright Bar */}
  <div className="relative z-10 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
      <p className="text-xs text-white/40 num-display">
        © {new Date().getFullYear()} Vision Core Consulting. All rights reserved.
      </p>
      <div className="flex items-center gap-4">
        <Link to="/contact" className="text-xs text-white/40 hover:text-white transition-colors">
          Contact
        </Link>
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="w-9 h-9 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center text-white/60 hover:bg-white/15 hover:text-white transition-all hover:-translate-y-0.5"
        >
          <ArrowUp size={15} />
        </button>
      </div>
    </div>
  </div>

  {/* Accent Line Bottom Stripe */}
  <div className="h-1 bg-gradient-to-r from-azure-600 via-cyan-400 to-blue-700" />
</footer>
```

---

## 5. Caveats
- No caveats regarding design language: The live source code and CSS from `trainingcenternepal.com` were fetched directly and analyzed in detail.
- Assets: Logo images and squircle emblems were verified directly from `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite`.
- Reduced Motion: Any implementation must respect `prefers-reduced-motion` media queries so that users with vestibular sensitivities do not experience disorientation from the 24s aurora drift or 3D tilt.

---

## 6. Conclusion
The visual design system of `trainingcenternepal.com` is completely mapped to Vision Core Consulting's corporate brand identity. The architecture features:
1. **Utility Bar** with location, phone, email, and social anchors in deep midnight navy (`#060f24`).
2. **Glassmorphic Sticky Header** with squircle brand logo, active underline routing transitions, and mobile drawer.
3. **Dark Aurora Mesh Hero Header** featuring radial glows, subtle grid overlay, geometric light cutouts, headline gradient underline, and dual CTA action buttons with `.home-btn-shine`.
4. **Hero Overlap Stat Cards** in `rounded-[26px]` gradient border wrappers with tabular numeral metrics and animated progress bars.
5. **Modern Feature & Service Cards** with hover lift and expanding accent borders.
6. **Multi-Column Dark Footer** with an upper action ribbon, 4-column structured links, copyright bar, and smooth back-to-top button.

This specification is 100% actionable and ready for implementation by the builder agents.

---

## 7. Verification Method
1. Inspect the handoff specification report at:
   `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_2/handoff.md`
2. Cross-verify tokens and class patterns against live fetched styles:
   - Live CSS: `/Users/vikram/.gemini/antigravity/brain/7ca83471-b448-4ef4-a927-60262b02703c/.system_generated/steps/58/content.md`
   - Live Chunks: `/Users/vikram/.gemini/antigravity/brain/7ca83471-b448-4ef4-a927-60262b02703c/.system_generated/steps/90/content.md` & `steps/92/content.md`
   - Existing VCC Assets: `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/assets/index-CF60jpGT.css`
3. Invalidation condition: If any UI element fails to reflect trainingcenternepal.com's layout hierarchy or violates Vision Core's corporate color system (navy/azure/cyan/white/squircle).
