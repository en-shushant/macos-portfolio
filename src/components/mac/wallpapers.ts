// Wallpapers: the photo plus a few gradients. `src` is what the WebGL glass samples; `css` is what the desktop shows.
export type Wallpaper = { id: string; name: string; css: string; src: string }

const grad = (stops: string[]) => {
  const n = stops.length - 1
  const s = stops.map((c, i) => `<stop offset="${(i / n).toFixed(2)}" stop-color="${c}"/>`).join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="0.25" y2="1">${s}</linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/></svg>`
  return { css: `linear-gradient(165deg, ${stops.join(", ")})`, src: "data:image/svg+xml," + encodeURIComponent(svg) }
}

export const WALLPAPERS: Wallpaper[] = [
  { id: "himalaya", name: "Himalaya Night", css: "url(/img/nepal-wallpaper.jpg) center top / cover no-repeat", src: "/img/nepal-wallpaper.jpg" },
  { id: "sunrise", name: "Sunrise", ...grad(["#1d2a6e", "#7a3b8c", "#d9607a", "#ffb26b"]) },
  { id: "ocean", name: "Ocean", ...grad(["#06213f", "#0b5a8a", "#2aa7c9", "#9be0e6"]) },
  { id: "graphite", name: "Graphite", ...grad(["#3a3f4c", "#1c1f27", "#0b0c10"]) },
]
