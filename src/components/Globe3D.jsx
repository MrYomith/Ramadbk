import { useRef, useEffect, useState, useMemo } from 'react'
import Globe from 'react-globe.gl'
import { allCountryDetails } from './countryData'

function Globe3D() {
  const globeEl = useRef()
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [clickedMarkerId, setClickedMarkerId] = useState(null)

  // Convert country data to array for markers
  const markers = useMemo(() => {
    return Object.values(allCountryDetails).map((country, idx) => ({
      id: idx + 1,
      lat: country.lat,
      lng: country.lng,
      name: country.name,
      code: country.code,
      ...country,
      size: 0.8,
      color: '#FF6B6B'
    }))
  }, [])

  // Sort markers alphabetically
  const sortedMarkers = useMemo(() => {
    return [...markers].sort((a, b) => a.name.localeCompare(b.name))
  }, [markers])

  // Filter markers based on search
  const filteredMarkers = useMemo(() => {
    if (!searchQuery) return sortedMarkers
    return sortedMarkers.filter(marker =>
      marker.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [sortedMarkers, searchQuery])

  // Initialize globe settings
  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true
      globeEl.current.controls().autoRotateSpeed = 0.1
      globeEl.current.controls().enableZoom = true
      globeEl.current.pointOfView({ altitude: 2.5 })
    }
  }, [])

  // Handle country click from search
  const handleCountryClick = (marker) => {
    setClickedMarkerId(marker.id)
    setSearchQuery('')
    setIsSearchOpen(false)

    if (globeEl.current) {
      globeEl.current.pointOfView(
        {
          lat: marker.lat,
          lng: marker.lng,
          altitude: 1.5
        },
        1500
      )
      // Stop auto-rotation when viewing a country
      globeEl.current.controls().autoRotate = false
    }
  }

  // Handle marker click on globe
  const handleMarkerClick = (marker) => {
    if (clickedMarkerId === marker.id) {
      // Close if clicking the same marker
      setClickedMarkerId(null)
      if (globeEl.current) {
        globeEl.current.controls().autoRotate = true
      }
    } else {
      // Open new marker
      setClickedMarkerId(marker.id)
      if (globeEl.current) {
        globeEl.current.controls().autoRotate = false
      }
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const searchContainer = document.getElementById('search-container-3d')
      if (searchContainer && !searchContainer.contains(event.target)) {
        setIsSearchOpen(false)
      }
    }

    if (isSearchOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isSearchOpen])

  return (
    <div className="w-full h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black p-3 relative overflow-hidden">
      <div className="max-w-full mx-auto h-full flex flex-col gap-3 relative z-10">
        {/* Search Bar - Above Globe */}
        <div id="search-container-3d" className="w-full relative">
          <input
            type="text"
            placeholder="🔍 Search countries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchOpen(true)}
            className="w-full px-6 py-4 text-lg border-2 border-blue-400 rounded-2xl bg-white/95 backdrop-blur-sm shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 font-medium"
          />

          {/* Dropdown Countries List */}
          {isSearchOpen && (
            <div
              className="absolute top-full left-0 right-0 mt-3 rounded-2xl shadow-2xl max-h-80 overflow-hidden border-2 border-blue-400/30 z-50"
              style={{ backgroundColor: '#ffffff' }}
            >
              <div className="overflow-y-auto max-h-80" style={{ backgroundColor: '#ffffff' }}>
                {filteredMarkers.length > 0 ? (
                  <ul className="divide-y divide-gray-100" style={{ backgroundColor: '#ffffff' }}>
                    {filteredMarkers.map((marker) => (
                      <li
                        key={marker.id}
                        onClick={() => handleCountryClick(marker)}
                        className="px-4 py-3 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 cursor-pointer transition-all duration-200 flex items-center gap-3 group"
                        style={{ backgroundColor: '#ffffff' }}
                      >
                        <img
                          src={`https://flagcdn.com/w40/${marker.code}.png`}
                          alt={marker.name}
                          className="w-8 h-6 flex-shrink-0 rounded shadow-md group-hover:scale-110 transition-transform duration-200"
                        />
                        <span className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                          {marker.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-8" style={{ backgroundColor: '#ffffff' }}>
                    No countries found
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Globe Container Box */}
        <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-3xl shadow-2xl border-2 border-blue-400/30 overflow-hidden relative">
          {/* Background Text Behind Earth in Universe/Stars */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <div className="text-center opacity-25">
              <h1 className="text-[12rem] font-black leading-none tracking-widest">
                <span className="text-white">RAMA DBK</span>
              </h1>
            </div>
          </div>


          {/* Instructions */}
          <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-xl shadow-xl p-4 max-w-xs border-2 border-blue-400/30">
            <h3 className="text-sm font-bold text-gray-900 mb-2">🌍 Interactive 3D Globe</h3>
            <ul className="text-xs text-gray-700 space-y-1">
              <li>• <strong>Drag</strong> to rotate the globe</li>
              <li>• <strong>Scroll</strong> to zoom in/out</li>
              <li>• <strong>Click flags</strong> to view details</li>
              <li>• <strong>Search</strong> to find countries</li>
            </ul>
          </div>

          {/* 3D Globe */}
          <Globe
            ref={globeEl}
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"

            htmlElementsData={markers}
            htmlLat="lat"
            htmlLng="lng"
            htmlAltitude={0.005}
            htmlElement={(d) => {
              const el = document.createElement('div')
              const isClicked = clickedMarkerId === d.id

              el.innerHTML = `
                <div class="flag-container" style="position: relative;">
                  <div class="flag-marker" style="
                    cursor: pointer;
                    transition: all 0.3s ease;
                    filter: drop-shadow(0 3px 6px rgba(0,0,0,0.4));
                  "
                  onmouseover="this.style.transform='scale(1.3)'"
                  onmouseout="this.style.transform='scale(1)'"
                  >
                    <img
                      src="https://flagcdn.com/w40/${d.code}.png"
                      style="
                        width: 40px;
                        height: 30px;
                        border: 2.5px solid white;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
                        object-fit: cover;
                        display: block;
                      "
                      alt="${d.name}"
                    />
                  </div>

                  ${isClicked ? `
                    <div class="country-popup" style="
                      position: absolute;
                      bottom: 40px;
                      left: 50%;
                      transform: translateX(-50%);
                      background: white;
                      border-radius: 12px;
                      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
                      padding: 16px;
                      min-width: 280px;
                      max-width: 320px;
                      z-index: 10000;
                      pointer-events: auto;
                    ">
                      <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 2px solid #e5e7eb;">
                        <h3 style="font-size: 18px; font-weight: bold; color: #1f2937; margin: 0 0 4px 0;">${d.name}</h3>
                        <p style="font-size: 12px; color: #6b7280; margin: 0;">${d.countryCode || 'N/A'}</p>
                      </div>

                      ${d.timeDifference ? `
                        <div style="margin-bottom: 10px; padding: 8px; background: linear-gradient(to right, #dbeafe, #e0e7ff); border-radius: 8px;">
                          <p style="font-size: 11px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0;">🕐 Time Difference</p>
                          <p style="font-size: 11px; color: #374151; margin: 0;">${d.timeDifference}</p>
                        </div>
                      ` : ''}

                      ${d.currency ? `
                        <div style="margin-bottom: 10px; padding: 8px; background: linear-gradient(to right, #d1fae5, #a7f3d0); border-radius: 8px;">
                          <p style="font-size: 11px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0;">💰 Currency</p>
                          <p style="font-size: 11px; color: #374151; margin: 0;">${d.currency}</p>
                        </div>
                      ` : ''}

                      ${d.port ? `
                        <div style="margin-bottom: 10px; padding: 8px; background: linear-gradient(to right, #cffafe, #a5f3fc); border-radius: 8px;">
                          <p style="font-size: 11px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0;">🚢 Port</p>
                          <p style="font-size: 11px; color: #374151; margin: 0;">${d.port}</p>
                        </div>
                      ` : ''}

                      ${d.shippingLine && d.shippingLine !== '---' ? `
                        <div style="margin-bottom: 10px; padding: 8px; background: linear-gradient(to right, #e0e7ff, #ddd6fe); border-radius: 8px;">
                          <p style="font-size: 11px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0;">🚛 Shipping Line</p>
                          <p style="font-size: 11px; color: #374151; margin: 0;">${d.shippingLine}</p>
                        </div>
                      ` : ''}

                      ${d.documents && d.documents !== '---' ? `
                        <div style="margin-bottom: 10px; padding: 8px; background: linear-gradient(to right, #fed7aa, #fde68a); border-radius: 8px;">
                          <p style="font-size: 11px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0;">📄 Required Documents</p>
                          <p style="font-size: 10px; color: #374151; margin: 0; line-height: 1.4;">${d.documents}</p>
                        </div>
                      ` : ''}

                      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                        <button onclick="event.stopPropagation()" style="
                          width: 100%;
                          padding: 8px;
                          background: linear-gradient(to right, #3b82f6, #8b5cf6);
                          color: white;
                          border: none;
                          border-radius: 8px;
                          font-size: 12px;
                          font-weight: 600;
                          cursor: pointer;
                        ">Close</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `

              el.style.pointerEvents = 'auto'
              el.style.cursor = 'pointer'
              el.onclick = () => handleMarkerClick(d)

              // Handle close button click
              const closeBtn = el.querySelector('button')
              if (closeBtn) {
                closeBtn.onclick = (e) => {
                  e.stopPropagation()
                  handleMarkerClick(d)
                }
              }

              return el
            }}

            atmosphereColor="#60a5fa"
            atmosphereAltitude={0.25}

            width={window.innerWidth}
            height={window.innerHeight - 120}
          />
        </div>
      </div>
    </div>
  )
}

export default Globe3D
