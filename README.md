# macOS-style portfolio

**Live demo: https://shushant.com.np**

A personal website dressed as a Mac desktop. Visitors get a menu bar, a dock, draggable windows, desktop widgets and a set of small tools for everyday life in Nepal. Everything is a static export: no server is needed to run it, and visitors' own notes, bookmarks and to-dos never leave their browser.

## What's in it

**Desktop**
- Menu bar with working File, Edit, View, Go, Window and Help menus, a Control Centre menu, battery, search and clock
- Dock with magnification, running-app dots and a Trash
- Draggable, maximisable windows with traffic-light buttons, Spotlight-style search (Cmd/Ctrl+K or `/`)
- Light and dark themes, optional interface sound effects, selectable wallpapers
- WebGL "liquid glass" renderer for the widgets, plus elastic hover and press animation
- Lock-screen style clock showing the Bikram Sambat date in Devanagari beside the English date

**Apps**
- **Finder**: sidebar, back and forward, icon and list views, search
- **Terminal**: `help`, `about`, `projects`, `skills`, `tools`, `open <tool>`, `theme`, `contact` and more
- **Notes**: a Notes-style list and page; visitors can write private notes with a title and body
- **Mail**: compose form that opens the visitor's own mail app
- **Safari**: bookmarks with site icons, emoji or image-link icons
- **Contacts** and **System Settings** (appearance, wallpaper, sound)

**Widgets**
- Nepali (Bikram Sambat) calendar with upcoming festivals and holidays
- Bookmarks, to-do list and Notes widgets

**Tools** (each opens in a popup)
Date converter (B.S. and A.D.), Nepali calendar, age calculator, number converter, Preeti to Unicode, Nepali typing and Unicode keyboard, address converter, PDF suite (merge, split, rotate, compress, convert), income tax, VAT, EMI and SIP, weighted average, GPA, NEPSE trade cost, IPO calendar, currency and rate lookups, text to speech and speech to text, festival planner, and more.

## Privacy

Notes, bookmarks, to-dos and settings are saved only in the visitor's browser (`localStorage`). Nothing is sent to a server. Site icons are requested straight from each site, with no third-party icon service.

## Tech

Next.js 16 (static export), React 19, Tailwind CSS 3, three.js, lucide-react, and a small custom WebGL2 glass shader (`src/components/glass`). Sounds are synthesised with the Web Audio API. Calendar and postal data are bundled as static JSON.

## Run it

```bash
npm install
npm run dev      # development
npm run build    # static export to ./out
```

Page content comes from `/api/content` (see `admin/`) and falls back to `src/content/default.json`, so the site also works as plain static files. To customise it, edit `src/content/default.json`.

## Licence

The code is MIT licensed (see `LICENSE`).

**Not covered by that licence:** the wallpaper photo (`public/img/nepal-wallpaper.jpg`) and the app icons in `public/img/icons/` are third-party artwork that belongs to their creators (and, for several, resembles Apple's own icons). Replace them with your own or properly licensed assets before reusing or redistributing this project.
