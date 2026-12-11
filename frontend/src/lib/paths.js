// Where the site lives. Locally and on a root domain it is "/"; on GitHub Pages it is "/Show-up-app/"
// (set by BASE_PATH at build time, see vite.config.js). Every in-app link and public-folder URL goes through
// these helpers, so routes are written as if the site were at the root: href("/climb"), asset("lottie/x.json").

const BASE = import.meta.env.BASE_URL // always ends with "/"

/** A route ("/today", "/climb/read", "/") as a URL on this site. */
export const href = (route) => BASE + route.replace(/^\//, '')

/** A file in public/ ("lottie/hero.json") as a URL on this site. */
export const asset = (file) => BASE + file.replace(/^\//, '')

/** The current route without the base: "/Show-up-app/climb/read" -> "/climb/read". */
export const currentRoute = (pathname = window.location.pathname) => {
  const base = BASE.replace(/\/$/, '')
  const rest = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  return rest.startsWith('/') ? rest : `/${rest}`
}
