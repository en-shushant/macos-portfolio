# Milestone 1 Layout Shell Architecture Blueprint Report

**Author**: Explorer M1-2 (Layout Shell Architect)  
**Date**: 2026-10-15  
**Working Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_2`  
**Target Build Directory**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`  
**Reference Files**:
- `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md`
- `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md`
- `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_1/handoff.md` & `vcc_content_inventory.json`
- `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_2/handoff.md`
- `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_3/handoff.md`
- `/Users/vikram/File System/Personal Folder/IT/UTTE Website/src/sections/Header.tsx` & `Footer.tsx`

---

## 1. Observation

### 1.1 Direct Observations from Reference Architecture (`trainingcenternepal.com` / UTTE Website)
Direct inspection of `/Users/vikram/File System/Personal Folder/IT/UTTE Website/src/sections/Header.tsx` and `Footer.tsx`, and `explorer_survey_2/handoff.md` revealed:
1. **Top Utility Bar**:
   - Live DOM on reference site: `<div class="bg-nepal-blue text-white text-xs relative z-50">` containing social anchors ("Follow us:"), location indicator with `MapPin`, phone link with `Phone`, and email link with `Mail`.
   - Responsive behavior: Location and email collapse on small viewports (< 640px) while preserving phone number and social icons, eliminating layout wrap or overflow.
2. **Sticky Glassmorphic Header**:
   - Header container: `<header class="sticky top-0 z-40 transition-all duration-500 bg-[#060f24]/90 backdrop-blur-md shadow-md h-20 md:h-24 border-b border-white/10">`.
   - Scroll-reactive transition: When `window.scrollY > 50`, the header smoothly compresses to `h-18 md:h-20 bg-[#060f24]/95 backdrop-blur-xl shadow-2xl border-b border-cyan-500/20`.
   - Squircle Emblem: `<div class="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-azure-600 to-navy-900 border border-white/15 p-1.5 shadow-lg group-hover:scale-105 transition-transform flex items-center justify-center">` hosting `logo-icon-white.png`.
   - Navigation Link Underlines: Expanding underline `<span class="absolute bottom-1 left-3 right-3 h-0.5 bg-gradient-to-r from-azure-400 to-cyan-400 transition-transform duration-300 rounded-full scale-x-0 group-hover:scale-x-100" />`, held at `scale-x-100` when route is active.
   - Primary CTA: High-contrast button with `.home-btn-shine` shimmer sweep on hover, linking to `/contact`.
3. **Mobile Drawer**:
   - Slide-over sheet overlay triggered by hamburger button on viewports `< 1024px`.
   - Full navigation hierarchy with direct access to dynamic sub-routes (`/services/:slug`, `/training/:slug`).
   - Body scroll locking (`overflow-hidden`) when drawer is active, keyboard dismissal via `Escape`, and automatic closure upon route navigation.
4. **Multi-Column Dark Footer**:
   - Upper Enquiry / Action Ribbon: `<div class="border-b border-white/10 py-6">` highlighting `"Ready to elevate your organization?"` with a direct consultation CTA button.
   - 4-Column Structured Catalog:
     - Column 1: Brand squircle logo, authentic mission statement, legal registrations (Office of Company Registrar, IRD Pokhara, Pokhara Metropolitan City), social links.
     - Column 2: Explore links (`/`, `/about`, `/teams`, `/services`, `/portfolio`, `/training`, `/insights`, `/careers`, `/contact`).
     - Column 3: Services & Training offerings linking directly to service and training slugs.
     - Column 4: Registered office address, phone numbers (`+977-9856065291`, `+977-61-123456`), email links (`info@visioncore.com.np`), and response commitment.
   - Tabular Copyright Bar: Tabular numerals (`tabular-nums`), copyright notice, Nepali motto (`भिजन कोर कन्सल्टिङ्ग प्रा.लि. — insight to impact`), and smooth back-to-top button.
   - Decorative Bottom Stripe: `h-1 bg-gradient-to-r from-azure-600 via-cyan-400 to-blue-700`.

### 1.2 Authentic Brand Data Observations (`vcc_content_inventory.json`)
Verified from `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_1/vcc_content_inventory.json`:
- **Company Name**: `Vision Core Consulting Pvt. Ltd.` (भिजन कोर कन्सल्टिङ्ग प्रा.लि.)
- **Registered Address**: `Pokhara Metropolitan City–26, Kaski, Nepal`
- **Primary Phone**: `+977-9856065291`
- **Secondary Phone**: `+977-61-123456`
- **Primary Email**: `info@visioncore.com.np`
- **Secondary Email**: `visioncorenepal@gmail.com`
- **Registrations**: `Office of the Company Registrar`, `Inland Revenue Department (Pokhara)`, `Pokhara Metropolitan City`
- **Socials**:
  - LinkedIn: `https://linkedin.com/company/visioncore`
  - Facebook: `https://facebook.com/visioncoreconsulting`
  - YouTube: `https://youtube.com/@visioncoreconsulting`
- **Brand Assets**: `/logo-icon-white.png`, `/logo-icon.png`, `/logo-full.png`, `/logo-white.png`.

---

## 2. Logic Chain

1. **Step 1: Visual Architecture Alignment**
   - The user request explicitly demands rebuilding Vision Core Consulting modeled directly after the visual architecture of `trainingcenternepal.com`.
   - The layout shell is the visual backbone that defines the entire user experience across all 9 pages. It must maintain identical structural cadence (utility bar $\rightarrow$ sticky glassmorphic header $\rightarrow$ page body $\rightarrow$ multi-column dark footer) while adopting Vision Core's corporate color identity (midnight navy `#060f24`, azure blue `#2563eb`, cyan `#06b6d4`, crisp white).

2. **Step 2: Component Modularity & Separation of Concerns**
   - To adhere to clean React 19 / TypeScript standards and eliminate monolithic component debt, the Layout Shell is partitioned into 5 discrete, strongly typed components:
     1. `TopUtilityBar.tsx`: Compact contact & social utility bar.
     2. `StickyHeader.tsx`: Scroll-compressed glassmorphic navigation header with desktop links, dropdowns, and mobile toggle.
     3. `MobileDrawer.tsx`: Accessible slide-over drawer with route links, expandable sub-menus, contact anchors, and focus management.
     4. `Footer.tsx`: Multi-column dark footer with consultation ribbon, 4-column structured catalog, copyright bar, and back-to-top button.
     5. `Layout.tsx`: Master layout coordinator integrating the shell components with React Router's `<Outlet />` and `<ScrollToTop />`.

3. **Step 3: State Management & Scroll Debouncing**
   - In `StickyHeader.tsx`, window scroll is tracked via a lightweight, passive scroll listener `window.addEventListener('scroll', handleScroll, { passive: true })` setting `isScrolled` to `true` when `window.scrollY > 50`.
   - Clean unmounting ensures zero memory leaks or re-render churn.
   - In `Layout.tsx`, mobile drawer open/close state is hoisted so that opening the hamburger in `StickyHeader` seamlessly activates `MobileDrawer` while synchronizing ARIA attributes (`aria-expanded`).

4. **Step 4: Micro-Interactions & Brand Fidelity**
   - Squircle branding: Scaled high-res PNG (`/logo-icon-white.png`) inside a squircle gradient container with subtle border highlights.
   - Nav Link indicator: Sliding gradient bar (`from-azure-400 to-cyan-400`) animating from `scale-x-0` to `scale-x-100` on hover, persisting at `scale-x-100` on active routes via `react-router-dom`'s `NavLink`.
   - Button shimmer: Primary CTA buttons employ `.home-btn-shine` CSS keyframe effect (`btnShine 1.1s ease-out`).
   - Back to top: Native smooth scrolling `window.scrollTo({ top: 0, behavior: 'smooth' })`.

5. **Step 5: Accessibility & Mobile Guardrails**
   - Semantic HTML5 tags (`<header>`, `<nav>`, `<aside>`, `<footer>`, `<main>`).
   - Screen reader attributes (`aria-label`, `aria-expanded`, `aria-hidden`, `role="dialog"`).
   - Body scroll locking via `document.body.style.overflow = 'hidden'` when the mobile drawer is open.
   - `Escape` key listener closes the drawer.
   - Prevention of horizontal overflow via `overflow-x-clip` on root wrappers and responsive `max-w-7xl` container bounding.

---

## 3. Caveats

1. **Asset Path Prerequisite**:
   - The components reference `/logo-icon-white.png` and `/logo-icon.png` from the `public/` directory. Explorer M1-1's asset copy script must migrate these assets from `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite` to `vcc_rebuild/public/`.
2. **Animation Class Dependency**:
   - The `.home-btn-shine` and `.num-display` helper classes are defined in `src/index.css` (specified by Explorer M1-1). If `index.css` is pending, the components will still render cleanly without syntax errors and fall back gracefully to standard hover transitions.
3. **Dropdown Handling**:
   - Desktop navigation includes dropdown menus for Services and Training to provide direct deep linking to `/services/:slug` and `/training/:slug`. On touch/mobile devices, the `MobileDrawer` provides expandable accordions for these sub-links.

---

## 4. Conclusion & Component Blueprint

Below are the exact, production-ready TypeScript component implementations for the Milestone 1 Layout Shell.

### 4.1 `src/components/TopUtilityBar.tsx`

```tsx
import React from 'react'
import { MapPin, Phone, Mail, Linkedin, Facebook, Youtube } from 'lucide-react'

export interface TopUtilityBarProps {
  className?: string
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({ className = '' }) => {
  return (
    <div 
      className={`bg-[#060f24] text-white text-xs relative z-50 border-b border-white/10 ${className}`}
      aria-label="Contact and Social Information"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between">
        {/* Left: Social Media Links */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-slate-400 font-medium mr-1">
            Follow us:
          </span>
          <div className="flex items-center gap-1.5">
            <a
              href="https://linkedin.com/company/visioncore"
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-200 hover:scale-105 border border-white/10 hover:border-azure-500"
              aria-label="Vision Core on LinkedIn"
            >
              <Linkedin size={13} />
            </a>
            <a
              href="https://facebook.com/visioncoreconsulting"
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-200 hover:scale-105 border border-white/10 hover:border-azure-500"
              aria-label="Vision Core on Facebook"
            >
              <Facebook size={13} />
            </a>
            <a
              href="https://youtube.com/@visioncoreconsulting"
              target="_blank"
              rel="noopener noreferrer"
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-200 hover:scale-105 border border-white/10 hover:border-azure-500"
              aria-label="Vision Core on YouTube"
            >
              <Youtube size={13} />
            </a>
          </div>
        </div>

        {/* Right: Contact Information Indicators */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Location Badge (Hidden on compact mobile) */}
          <div className="hidden md:flex items-center gap-2 text-slate-300">
            <MapPin size={13} className="text-cyan-400 shrink-0" />
            <span className="truncate max-w-[220px] lg:max-w-none">
              Pokhara Metropolitan City–26, Kaski, Nepal
            </span>
          </div>

          {/* Primary Phone Link */}
          <a
            href="tel:+9779856065291"
            className="flex items-center gap-2 text-slate-200 hover:text-cyan-400 font-medium transition-colors"
            title="Call Vision Core Consulting"
          >
            <Phone size={13} className="text-cyan-400 shrink-0" />
            <span>+977-9856065291</span>
          </a>

          {/* Email Link (Hidden on mobile < 640px) */}
          <a
            href="mailto:info@visioncore.com.np"
            className="hidden sm:flex items-center gap-2 text-slate-200 hover:text-cyan-400 font-medium transition-colors"
            title="Email Vision Core Consulting"
          >
            <Mail size={13} className="text-cyan-400 shrink-0" />
            <span>info@visioncore.com.np</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export default TopUtilityBar
```

---

### 4.2 `src/components/StickyHeader.tsx`

```tsx
import React, { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight, ChevronDown } from 'lucide-react'

export interface NavItem {
  name: string
  path: string
  children?: { name: string; path: string }[]
}

export interface StickyHeaderProps {
  onToggleMobileDrawer: () => void
  isMobileDrawerOpen: boolean
}

export const navigationItems: NavItem[] = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Teams', path: '/teams' },
  {
    name: 'Services',
    path: '/services',
    children: [
      { name: 'All Services', path: '/services' },
      { name: 'Management & Institutional Consulting', path: '/services/management-consulting' },
      { name: 'Research & Studies', path: '/services/research-studies' },
      { name: 'IT & Digital Solutions', path: '/services/it-digital' },
      { name: 'Project & Procurement', path: '/services/project-procurement' },
      { name: 'Capacity Development', path: '/services/capacity-development' },
      { name: 'AI & Emerging Technology', path: '/services/ai-emerging-tech' },
      { name: 'Vocational & Skills Development', path: '/services/vocational-skills' },
    ],
  },
  { name: 'Portfolio', path: '/portfolio' },
  {
    name: 'Training',
    path: '/training',
    children: [
      { name: 'All Programs', path: '/training' },
      { name: 'Vocational Training', path: '/training/vocational' },
      { name: 'Professional Development', path: '/training/professional' },
      { name: 'IT & Digital Skills', path: '/training/it-digital' },
      { name: 'AI/ML Training', path: '/training/ai-ml' },
    ],
  },
  { name: 'Insights', path: '/insights' },
  { name: 'Careers', path: '/careers' },
  { name: 'Contact', path: '/contact' },
]

export const StickyHeader: React.FC<StickyHeaderProps> = ({
  onToggleMobileDrawer,
  isMobileDrawerOpen,
}) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const location = useLocation()

  // Track scroll position to trigger height & blur compression at scrollY > 50
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // Initial check

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Close dropdown on route change
  useEffect(() => {
    setActiveDropdown(null)
  }, [location.pathname])

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ease-in-out ${
        isScrolled
          ? 'bg-[#060f24]/95 backdrop-blur-xl shadow-2xl h-18 md:h-20 border-b border-cyan-500/20'
          : 'bg-[#060f24]/90 backdrop-blur-md shadow-md h-20 md:h-24 border-b border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        {/* Brand Squircle Logo */}
        <Link
          to="/"
          className="flex items-center gap-3.5 group shrink-0 focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-2xl"
          aria-label="Vision Core Consulting Home"
        >
          <div className="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-azure-600 to-navy-900 border border-white/15 p-1.5 shadow-lg group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
            <img
              src="/logo-icon-white.png"
              alt="Vision Core Emblem"
              className="h-full w-full object-contain"
              onError={(e) => {
                // Fallback to logo-icon.png if white variant is loading
                ;(e.currentTarget as HTMLImageElement).src = '/logo-icon.png'
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg md:text-xl font-heading font-black text-white tracking-tight leading-none group-hover:text-cyan-400 transition-colors duration-200">
              Vision Core
            </span>
            <span className="text-[10px] md:text-[11px] font-semibold text-cyan-400 mt-1 uppercase tracking-wider">
              Consulting & Research
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main Navigation">
          {navigationItems.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0)
            const isChildActive = hasChildren
              ? item.children?.some((c) => location.pathname === c.path)
              : false

            if (hasChildren) {
              return (
                <div
                  key={item.path}
                  className="relative group"
                  onMouseEnter={() => setActiveDropdown(item.name)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `px-3 py-2 text-[14.5px] xl:text-[15px] font-semibold rounded-xl transition-all duration-200 relative group flex items-center gap-1 whitespace-nowrap ${
                        isActive || isChildActive
                          ? 'text-cyan-400'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.name}</span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            activeDropdown === item.name ? 'rotate-180 text-cyan-400' : 'text-slate-400'
                          }`}
                        />
                        {/* Animated sliding underline */}
                        <span
                          className={`absolute bottom-0.5 left-3 right-3 h-0.5 bg-gradient-to-r from-azure-400 to-cyan-400 transition-transform duration-300 rounded-full ${
                            isActive || isChildActive
                              ? 'scale-x-100'
                              : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                        />
                      </>
                    )}
                  </NavLink>

                  {/* Dropdown Menu */}
                  <div
                    className={`absolute top-full left-0 w-64 pt-2 transition-all duration-200 ${
                      activeDropdown === item.name
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-2 pointer-events-none'
                    }`}
                  >
                    <div className="bg-[#0a1330] border border-white/15 rounded-2xl p-2 shadow-2xl backdrop-blur-2xl">
                      {item.children?.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          className={`block px-3.5 py-2 text-xs font-medium rounded-xl transition-colors ${
                            location.pathname === subItem.path
                              ? 'bg-azure-600/30 text-cyan-300 font-semibold'
                              : 'text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {subItem.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 text-[14.5px] xl:text-[15px] font-semibold rounded-xl transition-all duration-200 relative group whitespace-nowrap ${
                    isActive
                      ? 'text-cyan-400'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.name}</span>
                    {/* Animated sliding underline */}
                    <span
                      className={`absolute bottom-0.5 left-3 right-3 h-0.5 bg-gradient-to-r from-azure-400 to-cyan-400 transition-transform duration-300 rounded-full ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            )
          })}

          {/* Primary CTA Button */}
          <div className="ml-3 xl:ml-4">
            <Link
              to="/contact"
              className="home-btn group relative inline-flex items-center gap-2 px-5 xl:px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-azure-600 via-blue-600 to-cyan-600 hover:from-azure-500 hover:to-cyan-500 transition-all duration-300 shadow-[0_4px_16px_rgba(37,99,235,0.4)] hover:shadow-cyan-500/40 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-1.5">
                <span>Partner With Us</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
              <span className="home-btn-shine" aria-hidden="true" />
            </Link>
          </div>
        </nav>

        {/* Mobile Hamburger / X Toggle Button */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className="lg:hidden p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white hover:text-cyan-400 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
          aria-label={isMobileDrawerOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
          aria-expanded={isMobileDrawerOpen}
        >
          {isMobileDrawerOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  )
}

export default StickyHeader
```

---

### 4.3 `src/components/MobileDrawer.tsx`

```tsx
import React, { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { X, ArrowRight, ChevronDown, Phone, Mail, MapPin, Linkedin, Facebook, Youtube } from 'lucide-react'
import { navigationItems } from './StickyHeader'

export interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null)
  const location = useLocation()

  // Close drawer on route change
  useEffect(() => {
    if (isOpen) {
      onClose()
    }
  }, [location.pathname])

  // Lock body scroll and handle Escape key dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const toggleSection = (name: string) => {
    setExpandedSection(expandedSection === name ? null : name)
  }

  return (
    <div
      className={`fixed inset-0 z-50 lg:hidden transition-visibility duration-300 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none delay-300'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
    >
      {/* Backdrop Dimmer */}
      <div
        className={`fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Drawer Sheet */}
      <aside
        className={`fixed top-0 right-0 h-full w-[85vw] max-w-sm bg-[#060f24] border-l border-white/10 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-azure-600 to-navy-900 border border-white/15 p-1 flex items-center justify-center">
              <img
                src="/logo-icon-white.png"
                alt="Vision Core Emblem"
                className="h-full w-full object-contain"
                onError={(e) => {
                  ;(e.currentTarget as HTMLImageElement).src = '/logo-icon.png'
                }}
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-black text-white text-base leading-none">
                Vision Core
              </span>
              <span className="text-[10px] text-cyan-400 font-medium tracking-wider uppercase mt-0.5">
                Consulting
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
            aria-label="Close Navigation Menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
          {navigationItems.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0)
            const isExpanded = expandedSection === item.name

            if (hasChildren) {
              return (
                <div key={item.path} className="rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between">
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex-1 px-4 py-3 text-base font-semibold rounded-l-xl transition-colors ${
                          isActive
                            ? 'text-cyan-400 bg-white/5'
                            : 'text-slate-200 hover:text-cyan-400 hover:bg-white/5'
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                    <button
                      type="button"
                      onClick={() => toggleSection(item.name)}
                      className="p-3 text-slate-400 hover:text-cyan-400 hover:bg-white/5 rounded-r-xl transition-colors"
                      aria-label={`Toggle ${item.name} Submenu`}
                    >
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-cyan-400' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Submenu List */}
                  {isExpanded && (
                    <div className="pl-4 pr-2 py-1 space-y-1 bg-[#0a1330]/60 rounded-xl mb-1 border-l-2 border-cyan-500/40">
                      {item.children?.map((subItem) => (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          onClick={onClose}
                          className={({ isActive }) =>
                            `block px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                              isActive
                                ? 'text-cyan-300 font-semibold bg-azure-600/30'
                                : 'text-slate-300 hover:text-white hover:bg-white/5'
                            }`
                          }
                        >
                          {subItem.name}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `block px-4 py-3 text-base font-semibold rounded-xl transition-colors ${
                    isActive
                      ? 'text-cyan-400 bg-white/5'
                      : 'text-slate-200 hover:text-cyan-400 hover:bg-white/5'
                  }`
                }
              >
                {item.name}
              </NavLink>
            )
          })}
        </div>

        {/* Drawer Footer with CTA & Contact */}
        <div className="p-4 border-t border-white/10 bg-[#060f24] space-y-4 shrink-0">
          <Link
            to="/contact"
            onClick={onClose}
            className="home-btn group relative flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-azure-600 to-cyan-600 hover:from-azure-500 hover:to-cyan-500 shadow-lg shadow-azure-600/30 overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              <span>Partner With Us</span>
              <ArrowRight size={16} />
            </span>
            <span className="home-btn-shine" aria-hidden="true" />
          </Link>

          {/* Quick Contact Info */}
          <div className="space-y-2 pt-1 text-xs text-slate-400">
            <a
              href="tel:+9779856065291"
              className="flex items-center gap-2.5 text-slate-300 hover:text-cyan-400 transition-colors"
            >
              <Phone size={13} className="text-cyan-400 shrink-0" />
              <span>+977-9856065291</span>
            </a>
            <a
              href="mailto:info@visioncore.com.np"
              className="flex items-center gap-2.5 text-slate-300 hover:text-cyan-400 transition-colors"
            >
              <Mail size={13} className="text-cyan-400 shrink-0" />
              <span>info@visioncore.com.np</span>
            </a>
            <div className="flex items-start gap-2.5 text-slate-400 text-[11px] leading-tight">
              <MapPin size={13} className="text-cyan-400 shrink-0 mt-0.5" />
              <span>Pokhara-26, Kaski, Nepal</span>
            </div>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-2 pt-2 border-t border-white/5">
            <a
              href="https://linkedin.com/company/visioncore"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={14} />
            </a>
            <a
              href="https://facebook.com/visioncoreconsulting"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              aria-label="Facebook"
            >
              <Facebook size={14} />
            </a>
            <a
              href="https://youtube.com/@visioncoreconsulting"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-azure-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              aria-label="YouTube"
            >
              <Youtube size={14} />
            </a>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default MobileDrawer
```

---

### 4.4 `src/components/Footer.tsx`

```tsx
import React from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  MapPin,
  Phone,
  Mail,
  Linkedin,
  Facebook,
  Youtube,
  ShieldCheck,
} from 'lucide-react'

export interface FooterProps {
  className?: string
}

export const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className={`relative overflow-hidden bg-[#060f24] text-white ${className}`}>
      {/* Ambient Radial Background Mesh */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 home-aurora opacity-25" />
        <div className="absolute inset-0 home-grid-lines opacity-[0.05]" />
      </div>

      {/* Top Action Ribbon (Consultation Enquiry Callout) */}
      <div className="relative z-10 border-b border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <span className="w-11 h-11 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Sparkles size={20} className="text-cyan-400" />
            </span>
            <div>
              <h4 className="font-heading font-bold text-base text-white">
                Ready to elevate your organization?
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Schedule an expert consultation with our strategy, research, and technology team.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="home-btn group relative inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-azure-600 via-blue-600 to-cyan-500 text-white text-sm font-bold shadow-lg shadow-azure-600/30 hover:shadow-cyan-500/40 transition-all duration-300 hover:-translate-y-0.5 overflow-hidden shrink-0"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              <span>Request a Consultation</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <span className="home-btn-shine" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4-Column Main Catalog Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand, Mission & Registrations (Span 4) */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-azure-600 to-navy-900 border border-white/15 p-1.5 shadow-lg group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                <img
                  src="/logo-icon-white.png"
                  alt="Vision Core Consulting"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    ;(e.currentTarget as HTMLImageElement).src = '/logo-icon.png'
                  }}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-black text-xl text-white tracking-tight leading-none group-hover:text-cyan-400 transition-colors">
                  Vision Core
                </span>
                <span className="text-[11px] font-semibold text-cyan-400 mt-1 uppercase tracking-wider">
                  Consulting & Research
                </span>
              </div>
            </Link>

            <p className="mt-5 text-sm text-slate-400 leading-relaxed max-w-sm">
              Vision Core Consulting delivers research, technology, and capacity-development solutions
              empowering institutions, businesses, and governments across Nepal.
            </p>

            {/* Official Legal Registrations Badge */}
            <div className="mt-5 p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                <ShieldCheck size={14} />
                <span>Authorized & Registered</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Company Registrar · IRD Pokhara · Pokhara Metropolitan City (Reg. 2082/09/29 BS)
              </p>
            </div>

            {/* Social Profile Links */}
            <div className="flex items-center gap-2.5 mt-6">
              <a
                href="https://linkedin.com/company/visioncore"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-azure-600 hover:border-azure-500 transition-all duration-200 hover:-translate-y-0.5"
                aria-label="LinkedIn"
              >
                <Linkedin size={15} />
              </a>
              <a
                href="https://facebook.com/visioncoreconsulting"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-azure-600 hover:border-azure-500 transition-all duration-200 hover:-translate-y-0.5"
                aria-label="Facebook"
              >
                <Facebook size={15} />
              </a>
              <a
                href="https://youtube.com/@visioncoreconsulting"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-azure-600 hover:border-azure-500 transition-all duration-200 hover:-translate-y-0.5"
                aria-label="YouTube"
              >
                <Youtube size={15} />
              </a>
            </div>
          </div>

          {/* Column 2: Explore Navigation (Span 2) */}
          <div className="lg:col-span-2">
            <h4 className="font-heading font-bold text-sm tracking-wider uppercase text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['Teams & Leadership', '/teams'],
                ['Services Catalog', '/services'],
                ['Portfolio', '/portfolio'],
                ['Training Programs', '/training'],
                ['Insights & Articles', '/insights'],
                ['Careers', '/careers'],
                ['Contact Us', '/contact'],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="group inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/60 transition-all duration-200 group-hover:w-3 group-hover:bg-cyan-400" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Core Practices & Services (Span 3) */}
          <div className="lg:col-span-3">
            <h4 className="font-heading font-bold text-sm tracking-wider uppercase text-white mb-4">
              Expertise
            </h4>
            <ul className="space-y-2.5">
              {[
                ['Management Consulting', '/services/management-consulting'],
                ['Research & Studies', '/services/research-studies'],
                ['IT & Digital Solutions', '/services/it-digital'],
                ['Project & Procurement', '/services/project-procurement'],
                ['Capacity Development', '/services/capacity-development'],
                ['AI & Emerging Tech', '/services/ai-emerging-tech'],
                ['Vocational Programs', '/training/vocational'],
                ['AI/ML Training', '/training/ai-ml'],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link
                    to={href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    <ArrowUpRight
                      size={13}
                      className="text-cyan-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Registered Office & Contact (Span 3) */}
          <div className="lg:col-span-3">
            <h4 className="font-heading font-bold text-sm tracking-wider uppercase text-white mb-4">
              Contact Us
            </h4>
            <ul className="space-y-3.5">
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <MapPin size={16} className="mt-0.5 text-cyan-400 shrink-0" />
                <span>Pokhara Metropolitan City–26, Kaski, Gandaki Province, Nepal</span>
              </li>
              <li>
                <a
                  href="tel:+9779856065291"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  <Phone size={16} className="text-cyan-400 shrink-0" />
                  <span>+977-9856065291</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+97761123456"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  <Phone size={16} className="text-cyan-400 shrink-0" />
                  <span>+977-61-123456</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@visioncore.com.np"
                  className="flex items-center gap-3 text-sm text-slate-400 hover:text-white transition-colors break-all"
                >
                  <Mail size={16} className="text-cyan-400 shrink-0" />
                  <span>info@visioncore.com.np</span>
                </a>
              </li>
            </ul>

            <div className="mt-5 text-[11px] text-slate-500">
              Hours: Sunday – Friday, 9:00 AM – 5:00 PM NPT
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Back-to-Top Bar */}
      <div className="relative z-10 border-t border-white/10 bg-[#060f24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 text-xs text-slate-400 num-display">
            <span>
              © {new Date().getFullYear()} Vision Core Consulting Pvt. Ltd. All rights reserved.
            </span>
            <span className="hidden sm:inline text-white/20">|</span>
            <span className="text-slate-500 font-medium">
              भिजन कोर कन्सल्टिङ्ग प्रा.लि. — insight to impact
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/contact"
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Enquire
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/15 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              aria-label="Back to top of page"
            >
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Decorative Brand Accent Line */}
      <div className="h-1 bg-gradient-to-r from-azure-600 via-cyan-400 to-blue-700" />
    </footer>
  )
}

export default Footer
```

---

### 4.5 `src/components/Layout.tsx`

```tsx
import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import TopUtilityBar from './TopUtilityBar'
import StickyHeader from './StickyHeader'
import MobileDrawer from './MobileDrawer'
import Footer from './Footer'

export const Layout: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false)

  const toggleMobileDrawer = () => {
    setIsMobileDrawerOpen((prev) => !prev)
  }

  const closeMobileDrawer = () => {
    setIsMobileDrawerOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#060f24] text-white overflow-x-clip selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 1. Top Contact & Utility Bar */}
      <TopUtilityBar />

      {/* 2. Sticky Glassmorphic Header */}
      <StickyHeader
        onToggleMobileDrawer={toggleMobileDrawer}
        isMobileDrawerOpen={isMobileDrawerOpen}
      />

      {/* 3. Mobile Navigation Slide-Over Drawer */}
      <MobileDrawer
        isOpen={isMobileDrawerOpen}
        onClose={closeMobileDrawer}
      />

      {/* 4. Dynamic Page Content Slot */}
      <main className="flex-1 min-h-[calc(100vh-160px)]">
        <Outlet />
      </main>

      {/* 5. Multi-Column Dark Footer */}
      <Footer />
    </div>
  )
}

export default Layout
```

---

## 5. Verification Method

To verify the Layout Shell implementation:

1. **Verify TypeScript Typings & Component Imports**:
   - Save the code blocks above into `src/components/TopUtilityBar.tsx`, `src/components/StickyHeader.tsx`, `src/components/MobileDrawer.tsx`, `src/components/Footer.tsx`, and `src/components/Layout.tsx`.
   - Run type check:
     ```bash
     cd "/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild"
     npx tsc --noEmit
     ```
   - Success condition: Zero diagnostic errors.

2. **Verify Scroll Compression Micro-Interaction**:
   - In browser, scroll down past 50px on any page.
   - Observe header transition:
     - Height compresses from `h-20/24` to `h-18/20`.
     - Background changes from `bg-[#060f24]/90` to `bg-[#060f24]/95` with `backdrop-blur-xl`.
     - Border changes to `border-cyan-500/20`.

3. **Verify Mobile Navigation Drawer & Escape Key**:
   - Resize viewport to 375px (mobile).
   - Click hamburger icon: drawer slides in from right, backdrop dims, body scrolling locks (`document.body.style.overflow = 'hidden'`).
   - Press `Escape` key or click outside on backdrop: drawer smoothly closes and body scrolling restores.
   - Click any link: drawer navigates to route and automatically closes.

4. **Verify Multi-Column Footer & Back-to-Top**:
   - Scroll to bottom: verify consultation ribbon, 4 distinct columns, registration details, copyright bar, and bottom gradient accent line.
   - Click back-to-top button: window smoothly scrolls to top position `(0, 0)`.

5. **Invalidation Condition**:
   - Any layout shift, broken Lucide icon, missing contact information, or horizontal scroll overflow on mobile widths (< 414px).
