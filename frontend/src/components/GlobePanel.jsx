// COMPONENT: the dark panel on the left of Home, with the globe behind everything.
// Used by: Home

import globe from '../assets/globe.png'

export default function GlobePanel({ children, className = '', backdrop }) {
  return (
    <section className={`relative overflow-hidden bg-night text-print ${className}`}>
      {backdrop ?? (
        <>
          {/* the globe picture fills the panel and gets cropped to fit */}
          <img
            src={globe}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* a soft dark fade on the left so the headline stays easy to read */}
          <div className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/20 to-transparent" />
        </>
      )}

      {/* everything inside the panel sits above the globe. pointer-events-none lets the
          mouse reach the globe underneath, and links turn it back on with pointer-events-auto */}
      <div className="pointer-events-none relative z-10 flex w-full flex-1 flex-col p-6 md:p-12">
        {children}
      </div>
    </section>
  )
}