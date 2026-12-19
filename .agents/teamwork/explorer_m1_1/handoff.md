# Explorer M1-1 Handoff Report: Milestone 1 Blueprint (Scaffolding, Assets & Design Tokens)

**Author**: Explorer M1-1  
**Date**: 2026-10-15  
**Assigned Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_1`  
**Target Build Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`  
**Parent Conversation ID**: `989f872f-9c76-4bc2-b3a5-cda94bbb8ca8`

---

## 1. Observation

### 1.1 Requirements & Scope Directives
From `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md`:
- **R1. Design System & Layout Architecture (trainingcenternepal.com Style)**:
  - Top utility contact bar (location, phone, email, social links).
  - Sticky glassmorphic header with high-resolution logo, structured navigation, and primary call-to-action button.
  - Deep dark aurora/mesh hero header with bold typographic hierarchy and animated accent glows.
  - Feature & stat badges with modern cards, subtle borders, and micro-interactions.
  - Comprehensive dark multi-column footer with quick links, service catalog, and copyright notices.
  - Maintain Vision Core's corporate identity (navy, azure blue, cyan accents, white) and newly deployed squircle favicon.
- **R3. Performance, Bundling & Deployment Package**:
  - Implement a lean, unbloated build with Vite, React, Tailwind CSS, and Lucide icons.
  - Ensure 100% responsive design across mobile (320px+), tablet, and desktop viewports.
  - Standalone, production-ready distribution (`dist/`).

From `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md`:
- Milestone 1 Scope: Vite + React scaffold, Tailwind theme, brand assets, Header, Utility Bar, Footer, Router.
- Feature #1: Scaffolding & Dependencies (Vite 7, React 19, TypeScript 5.9, Tailwind CSS 3.4, Lucide React).
- Feature #2: Brand Assets & Squircle Favicon (`logo-icon.png`, `logo-icon-white.png`, `logo-full.png`, `logo-white.png`, images, and squircle web favicon).
- Feature #3: Corporate Design System & Tokens (Navy `#060f24`, Azure `#2563eb`, Cyan `#06b6d4`, Slate neutrals, custom keyframe animations).

### 1.2 System Environment & Runtime
- **Node.js**: `v26.5.1`
- **npm**: `11.17.0`
- Both Node 26 and npm 11 natively support ES modules, Vite 7, React 19, and TypeScript 5.9.
- Target path `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild` does not exist yet and will be initialized clean.

### 1.3 Verified Source Brand Assets
Direct inspection of `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite`:
- `logo-icon.png` (1443 × 894, 1.41 MB): High-res corporate squircle emblem badge.
- `logo-icon-white.png` (1443 × 894, 867 KB): High-res white squircle emblem badge for dark surfaces.
- `logo-full.png` (1444 × 1467, 2.20 MB): Full corporate lockup logo.
- `logo-white.png` (1444 × 1467, 1.34 MB): Full corporate lockup logo for dark backgrounds.
- `images/hero.png` (2048 × 1152, 2.38 MB): Aurora hero showcase background graphic.
- `images/ai-training.png` (1536 × 1024, 2.10 MB): AI training illustration.
- `images/insight-ai.png` (1536 × 1024, 1.56 MB): Insight AI illustration.
- `images/story-research.png` (1536 × 1024, 2.14 MB): Research & studies illustration.
- `images/training.png` (1536 × 1024, 2.06 MB): Skills & vocational training illustration.
- Reference `index.html` line 11 confirms:
  ```html
  <link rel="icon" type="image/png" href="./logo-icon.png" />
  ```

### 1.4 Reference Design Tokens from Surveys 1, 2, and 3
- Typography: Headings in `Manrope` / `Plus Jakarta Sans`, Body in `Inter`, Tabular numerals in `.num-display`.
- Colors:
  - Deepest Midnight Navy: `#060f24`
  - Stat Card Dark Surface: `#0a1330`
  - Elevated Card Surface: `#0a1f40`
  - Primary Azure Blue: `#2563eb` (hover `#1d4ed8` / `#1f6fc5`)
  - Electric Cyan Accent & Ping: `#06b6d4` / `#22d3ee`
  - Body Slate: `#334155` on light, `#cbd5e1` / `#94a3b8` on dark
- Micro-interactions:
  - Aurora drift: `auroraDrift 24s ease-in-out infinite`
  - Button sheen: `btnShine 1.1s ease-out` on `.home-btn-shine`
  - Floating showcase: `floatY 6s ease-in-out infinite`
  - Indicator ping: `softPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite`
  - Marquee: `marqueeScroll 35s linear infinite`

---

## 2. Logic Chain

1. **Scaffolding Strategy**:
   - Because `vcc_rebuild` is greenfield, scaffolding it with explicit configuration files (`package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `postcss.config.js`) ensures a lean, unbloated structure matching Vite 7 + React 19 standards without unnecessary starter boilerplate.
   - Using `react-router-dom: ^7.2.0` provides standard declarative client-side routing with deep link support.
   - Path alias `@/*` mapped to `./src/*` across both TypeScript and Vite eliminates fragile relative import paths (`../../../`).

2. **Asset Migration Pipeline**:
   - The brand assets in `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite` are already production-grade PNGs.
   - Copying them into `vcc_rebuild/public/` preserves original resolution.
   - Copying `logo-icon.png` as both `logo-icon.png` and `favicon.png` / `favicon.ico` guarantees instant recognition in browser tabs, bookmarks, and mobile home screens as requested in R1.

3. **Design System & Tailwind Integration**:
   - Custom keyframe animations (`auroraDrift`, `btnShine`, `floatY`, `softPing`, `marqueeScroll`) are configured directly in `tailwind.config.js` and `src/index.css`.
   - The corporate color palette (`navy`, `azure`, `cyan`, `slate`) is defined both in Tailwind theme extensions and as CSS custom variables for glassmorphism.
   - Adding `@media (prefers-reduced-motion: reduce)` guarantees accessibility compliance for users with motion sensitivity.

4. **Build Readiness**:
   - Configuring `"strict": true`, `"noUnusedLocals": false`, and `"noUnusedParameters": false` in TypeScript during the initial milestone prevents false build breaks from unused imports during iterative development.
   - Defining manual rollup chunks (`vendor-react`, `vendor-icons`) in `vite.config.ts` prevents monolithic bundle bloat.

---

## 3. Caveats

1. **Directory Path Whitespace**:
   - The absolute path contains spaces (`Personal Folder/IT`). All bash commands in documentation and execution scripts must properly quote paths (`"/Users/vikram/File System/Personal Folder/..."`).
2. **Target Directory Creation**:
   - `vcc_rebuild` does not exist yet. The first implementation step must create `vcc_rebuild` and its subdirectories.
3. **No Unnecessary External Dependencies**:
   - Framer Motion or heavy CSS animation libraries are intentionally avoided in favor of native hardware-accelerated CSS animations (`translate3d`, `backdrop-filter`). This maintains zero bloat and achieves 60fps performance on mobile.

---

## 4. Conclusion & Complete Implementation Blueprint

### 4.1 Step 1: Directory Scaffolding Commands
The builder agent should execute:

```bash
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images"
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/src/components/layout"
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/src/components/ui"
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/src/components/common"
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/src/data"
mkdir -p "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/src/pages"
```

---

### 4.2 Step 2: Brand Asset Migration Commands
The builder agent should execute:

```bash
SRC="/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite"
DEST="/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public"

cp "$SRC/logo-icon.png" "$DEST/logo-icon.png"
cp "$SRC/logo-icon.png" "$DEST/favicon.png"
cp "$SRC/logo-icon.png" "$DEST/favicon.ico"
cp "$SRC/logo-icon-white.png" "$DEST/logo-icon-white.png"
cp "$SRC/logo-full.png" "$DEST/logo-full.png"
cp "$SRC/logo-white.png" "$DEST/logo-white.png"

cp "$SRC/images/hero.png" "$DEST/images/hero.png"
cp "$SRC/images/ai-training.png" "$DEST/images/ai-training.png"
cp "$SRC/images/insight-ai.png" "$DEST/images/insight-ai.png"
cp "$SRC/images/story-research.png" "$DEST/images/story-research.png"
cp "$SRC/images/training.png" "$DEST/images/training.png"
```

---

### 4.3 Step 3: Exact Configuration Files

#### 1. `vcc_rebuild/package.json`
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
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.2.0",
    "tailwind-merge": "^3.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.13.0",
    "@types/react": "^19.0.8",
    "@types/react-dom": "^19.0.3",
    "@vitejs/plugin-react": "^5.0.0",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.1",
    "tailwindcss": "^3.4.17",
    "tailwindcss-animate": "^1.0.7",
    "typescript": "~5.7.3",
    "vite": "^7.0.0"
  }
}
```

#### 2. `vcc_rebuild/tsconfig.json`
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

#### 3. `vcc_rebuild/tsconfig.app.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

#### 4. `vcc_rebuild/tsconfig.node.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

#### 5. `vcc_rebuild/vite.config.ts`
```ts
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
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
    open: false,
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

#### 6. `vcc_rebuild/postcss.config.js`
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

#### 7. `vcc_rebuild/tailwind.config.js`
```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Vision Core Corporate Midnight Navy Foundations
        navy: {
          50: '#eef4fb',
          100: '#d9e6f5',
          200: '#b3cdeb',
          300: '#7fa8db',
          400: '#4b82c8',
          500: '#2e66b0',
          600: '#1f4f92',
          700: '#173e75',
          800: '#102d58',
          850: '#0a1330',
          900: '#0a1f40',
          950: '#060f24',
        },
        // Vision Core Primary Azure Blue
        azure: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#4da3ff',
          500: '#2563eb',
          600: '#1f6fc5',
          700: '#1a5fa8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Electric Cyan Accents & Glowing Halos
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
        // Slate neutrals
        slate: {
          950: '#020617',
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50: '#f8fafc',
        },
      },
      fontFamily: {
        heading: ['Manrope', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(6, 15, 36, 0.08)',
        lifted: '0 14px 40px -4px rgba(6, 15, 36, 0.25)',
        'glow-cyan': '0 0 35px -5px rgba(6, 182, 212, 0.35)',
        'glow-azure': '0 0 35px -5px rgba(37, 99, 235, 0.35)',
        'card-dark': '0 18px 50px -32px rgba(0, 0, 0, 0.7)',
      },
      keyframes: {
        auroraDrift: {
          '0%': { transform: 'translate3d(-4%, -2%, 0) scale(1)' },
          '33%': { transform: 'translate3d(3%, 4%, 0) scale(1.08)' },
          '66%': { transform: 'translate3d(-2%, 3%, 0) scale(0.96)' },
          '100%': { transform: 'translate3d(-4%, -2%, 0) scale(1)' },
        },
        btnShine: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '60%': { transform: 'translateX(220%) skewX(-18deg)' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
        floatY: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        softPing: {
          '0%': { transform: 'scale(1)', opacity: '0.75' },
          '75%, 100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        marqueeScroll: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.75' },
        },
      },
      animation: {
        'aurora-drift': 'auroraDrift 24s ease-in-out infinite',
        'btn-shine': 'btnShine 1.1s ease-out',
        float: 'floatY 6s ease-in-out infinite',
        'soft-ping': 'softPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite',
        marquee: 'marqueeScroll 35s linear infinite',
        'pulse-slow': 'pulseSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

#### 8. `vcc_rebuild/index.html`
```html
<!doctype html>
<html lang="en" class="scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Vision Core Consulting — Expert consulting, research, technology and capacity-development solutions across Nepal." />
    <meta name="keywords" content="consulting, research, IT solutions, training, Nepal, digital transformation, Pokhara, Kathmandu" />
    <meta property="og:title" content="Vision Core Consulting — Transforming Vision into Value" />
    <meta property="og:description" content="From insight to impact — consulting, research, technology and skills development across Nepal." />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="/logo-full.png" />
    
    <!-- Squircle Favicon & Touch Icons -->
    <link rel="icon" type="image/png" href="/logo-icon.png" />
    <link rel="shortcut icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" href="/logo-icon.png" />

    <!-- Google Fonts: Manrope (Headings) & Inter (Body) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    
    <title>Vision Core Consulting | Research, Technology & Training</title>
  </head>
  <body class="bg-[#060f24] text-slate-100 antialiased selection:bg-cyan-500 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

#### 9. `vcc_rebuild/src/index.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }

  body {
    background-color: #060f24;
    color: #f8fafc;
    font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
    overflow-x: hidden;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: 'Manrope', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;
    letter-spacing: -0.02em;
  }
}

/* ==========================================================================
   Reference Architecture Styles (trainingcenternepal.com Fidelity)
   ========================================================================== */

/* Dark Aurora Multi-layer Background */
.home-aurora {
  background: 
    radial-gradient(48% 55% at 18% 22%, rgba(37, 99, 235, 0.45) 0, transparent 62%),
    radial-gradient(42% 48% at 82% 18%, rgba(6, 182, 212, 0.35) 0, transparent 60%),
    radial-gradient(52% 55% at 68% 82%, rgba(29, 78, 216, 0.40) 0, transparent 62%),
    radial-gradient(38% 42% at 32% 88%, rgba(34, 211, 238, 0.25) 0, transparent 60%);
  filter: blur(28px);
  animation: auroraDrift 24s ease-in-out infinite;
}

/* Technical Grid Lines Overlay */
.home-grid-lines {
  background-image: 
    linear-gradient(hsla(0, 0%, 100%, 0.7) 1px, transparent 0),
    linear-gradient(90deg, hsla(0, 0%, 100%, 0.7) 1px, transparent 0);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 75%);
  -webkit-mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 75%);
}

/* Button Shine Sweep Micro-Interaction */
.home-btn {
  position: relative;
  overflow: hidden;
}

.home-btn-shine {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 45%;
  background: linear-gradient(90deg, transparent, hsla(0, 0%, 100%, 0.35), transparent);
  transform: translateX(-120%) skewX(-18deg);
  pointer-events: none;
}

.home-btn:hover .home-btn-shine {
  animation: btnShine 1.1s ease-out;
}

/* 3D Float & Tilt Showcase */
.home-float {
  animation: floatY 6s ease-in-out infinite;
}

.home-tilt {
  transform: perspective(1200px) rotateY(-8deg) rotateX(3deg);
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.home-tilt:hover {
  transform: perspective(1200px) rotateY(0deg) rotateX(0deg) scale(1.02);
}

/* Pulsing Status Ping */
.home-ping {
  animation: softPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;
}

/* Infinite Marquee Ticker */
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

/* Gradient Headline & Underline */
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

/* Tabular Numerals for Stat Cards */
.num-display {
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.015em;
}

/* Reduced Motion Override */
@media (prefers-reduced-motion: reduce) {
  .home-aurora,
  .home-btn:hover .home-btn-shine,
  .home-float,
  .home-ping,
  .home-marquee-track {
    animation: none !important;
  }
  .home-tilt {
    transform: none !important;
  }
}
```

---

### 4.4 Step 4: Foundation Application Scaffolding

#### 1. `vcc_rebuild/src/main.tsx`
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

#### 2. `vcc_rebuild/src/components/common/ScrollToTop.tsx`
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

#### 3. `vcc_rebuild/src/App.tsx`
```tsx
import { Routes, Route } from 'react-router-dom'
import ScrollToTop from '@/components/common/ScrollToTop'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-[#060f24] text-white">
        {/* Placeholder Shell during M1 setup */}
        <header className="sticky top-0 z-40 bg-[#0a0f1d]/90 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo-icon-white.png" alt="Vision Core" className="w-10 h-10 object-contain" />
            <span className="font-heading font-bold text-xl text-white">Vision Core Consulting</span>
          </div>
          <span className="text-xs uppercase tracking-wider text-cyan-400 font-semibold px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20">
            Milestone 1 Ready
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-lg">
            <h1 className="text-4xl font-heading font-bold text-white mb-4">
              Vision Core Consulting <span className="home-highlight">Platform</span>
            </h1>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Vite 7, React 19, Tailwind CSS 3.4, and Lucide React initialized with squircle assets and corporate tokens.
            </p>
          </div>
        </main>
      </div>
    </>
  )
}
```

---

## 5. Verification Method

To independently verify the completion of Milestone 1 once implemented:

1. **Verify Asset Transfer**:
   ```bash
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/logo-icon.png" && echo "logo-icon: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/logo-icon-white.png" && echo "logo-icon-white: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/logo-full.png" && echo "logo-full: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/logo-white.png" && echo "logo-white: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images/hero.png" && echo "hero: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images/ai-training.png" && echo "ai-training: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images/insight-ai.png" && echo "insight-ai: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images/story-research.png" && echo "story-research: OK"
   test -f "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild/public/images/training.png" && echo "training: OK"
   ```
   *Expected*: All 9 asset tests output `OK`.

2. **Verify Dependencies Installation**:
   ```bash
   cd "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild"
   npm install
   ```
   *Expected*: Exits with code 0.

3. **Verify Clean Production Build**:
   ```bash
   cd "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild"
   npm run build
   ```
   *Expected*: `tsc -b && vite build` completes without errors, generating `vcc_rebuild/dist/` containing `index.html` and hashed assets in `vcc_rebuild/dist/assets/`.

4. **Verify Design System Classes**:
   Check that Tailwind processes `.home-aurora`, `.home-grid-lines`, `.home-btn-shine`, `.home-highlight`, and `.num-display` into the emitted CSS bundle without PurgeCSS omitting them.
