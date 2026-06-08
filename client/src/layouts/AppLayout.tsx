import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function AppLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: '#f0f9ff' }}>
      {/* ── Decorative blobs — teal, low opacity ── */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 h-[480px] w-[480px] opacity-[0.05]"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#0d9488"
          d="M44.7,-62.3C56.8,-53.2,63.7,-37.6,67.2,-21.5C70.7,-5.4,70.8,11.2,64.6,25.1C58.4,39,45.9,50.2,31.8,57.4C17.7,64.6,2,67.8,-14.3,65.5C-30.6,63.2,-47.5,55.4,-58.3,42.7C-69.1,30,-73.8,12.4,-71.2,-3.9C-68.6,-20.2,-58.7,-35.2,-46.3,-44.4C-33.9,-53.6,-19,-57,-2.8,-53.7C13.4,-50.4,32.6,-71.4,44.7,-62.3Z"
          transform="translate(100 100)"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] opacity-[0.04]"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#0d9488"
          d="M39.5,-51.2C50.3,-42.3,57.5,-29.1,60.8,-14.8C64.1,-0.5,63.5,14.9,57.1,27.6C50.7,40.3,38.5,50.3,24.6,56.5C10.7,62.7,-4.9,65.1,-19.3,61.2C-33.7,57.3,-46.9,47.1,-55.4,33.7C-63.9,20.3,-67.7,3.7,-64.3,-11.1C-60.9,-25.9,-50.3,-38.9,-37.8,-47.5C-25.3,-56.1,-10.9,-60.3,2.5,-63.3C15.9,-66.3,28.7,-60.1,39.5,-51.2Z"
          transform="translate(100 100)"
        />
      </svg>

      <Navbar />
      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
