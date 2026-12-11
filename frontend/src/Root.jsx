import { Suspense, lazy } from 'react'

// Routes (DESIGN.md 19): "/" is the landing page; /today, /habits, /week and the rest are the app.
// Both are lazy so the landing page never loads the app shell and the app never loads Lottie or narration.
const Landing = lazy(() => import('./components/landing/LandingPage.jsx'))
const App = lazy(() => import('./App.jsx'))

const isLanding = () => window.location.pathname === '/' || window.location.pathname === '/index.html'

export default function Root() {
  return <Suspense fallback={null}>{isLanding() ? <Landing /> : <App />}</Suspense>
}
