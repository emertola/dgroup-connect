"use client"

import { useEffect, useState, useRef } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { createClient } from "@/lib/supabase/client"
import type { SmallGroup } from "@/lib/supabase/types"
import { GroupDetailDrawer } from "./group-detail-drawer"

// Fix for default marker icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Default center: Quezon City, Metro Manila (adjust to your church location)
const DEFAULT_CENTER: [number, number] = [14.6760, 121.0437]
const DEFAULT_ZOOM = 13
const USER_LOCATION_ZOOM = 14

interface GroupMapProps {
  className?: string
}

/**
 * Component to handle map initialization and user location centering
 */
function MapController({ userLocation }: { userLocation: [number, number] | null }) {
  const map = useMap()
  
  useEffect(() => {
    // Invalidate size when map is shown (fixes display issues)
    setTimeout(() => {
      map.invalidateSize()
    }, 100)
  }, [map])

  // Pan to user location when available
  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, USER_LOCATION_ZOOM, {
        animate: true,
        duration: 1.5,
      })
    }
  }, [userLocation, map])

  return null
}

/**
 * Main map component for displaying small groups
 */
export function GroupMap({ className }: GroupMapProps) {
  const [mounted, setMounted] = useState(false)
  const [groups, setGroups] = useState<SmallGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGroup, setSelectedGroup] = useState<SmallGroup | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  // Only render map on client-side (Leaflet requires window object)
  useEffect(() => {
    setMounted(true)
  }, [])

  // Request user's geolocation
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUserLocation([latitude, longitude])
        },
        (error) => {
          console.log('Geolocation permission denied or unavailable:', error.message)
          // Silently fall back to default center
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000, // Cache location for 5 minutes
        }
      )
    }
  }, [mounted])

  // Fetch active groups from Supabase
  useEffect(() => {
    async function fetchGroups() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('small_groups')
          .select('*')
          .eq('is_active', true)
          .order('name')

        if (error) {
          console.error('Error fetching groups:', error)
          return
        }

        setGroups(data || [])
      } catch (error) {
        console.error('Error fetching groups:', error)
      } finally {
        setLoading(false)
      }
    }

    if (mounted) {
      fetchGroups()
    }
  }, [mounted])

  // Handle clicks on "View Details" buttons inside popups
  useEffect(() => {
    const container = mapContainerRef.current
    if (!container || !mounted) return

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('view-details-btn')) {
        const groupId = target.getAttribute('data-group-id')
        if (groupId) {
          const group = groups.find(g => g.id === groupId)
          if (group) {
            setSelectedGroup(group)
            setDrawerOpen(true)
          }
        }
      }
    }

    container.addEventListener('click', handleClick)

    return () => {
      container.removeEventListener('click', handleClick)
    }
  }, [mounted, groups])

  // Handle marker click
  const handleViewDetails = (group: SmallGroup) => {
    setSelectedGroup(group)
    setDrawerOpen(true)
  }

  if (!mounted || loading) {
    return (
      <div className={className}>
        <div className="flex h-full items-center justify-center bg-muted">
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div ref={mapContainerRef} className={className}>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          scrollWheelZoom={true}
          className="h-full w-full rounded-lg"
          zoomControl={true}
        >
          <MapController userLocation={userLocation} />
          
          {/* OpenStreetMap Tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Dynamic group markers */}
          {groups.map((group) => (
            <Marker 
              key={group.id}
              position={[group.latitude, group.longitude]}
            >
              <Popup>
                <div className="p-1 min-w-[200px]">
                  <h3 className="font-semibold text-sm">{group.name}</h3>
                  <p className="text-xs text-muted-foreground capitalize mb-1">{group.category}</p>
                  <p className="text-xs mb-1">{group.schedule}</p>
                  <p className="text-xs text-muted-foreground mb-2">Leader: {group.leader_name}</p>
                  <button
                    data-group-id={group.id}
                    className="view-details-btn w-full text-xs bg-primary text-primary-foreground hover:bg-primary/90 rounded px-2 py-1.5 font-medium transition-colors cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Group Detail Drawer - outside map container */}
      <GroupDetailDrawer
        group={selectedGroup}
        open={drawerOpen}
        onOpenChange={(open) => setDrawerOpen(open)}
      />
    </>
  )
}
