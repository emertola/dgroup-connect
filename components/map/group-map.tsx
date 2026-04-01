"use client"

import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { createClient } from "@/lib/supabase/client"
import type { SmallGroup } from "@/lib/supabase/types"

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

interface GroupMapProps {
  className?: string
}

/**
 * Component to handle map initialization and center
 */
function MapController() {
  const map = useMap()
  
  useEffect(() => {
    // Invalidate size when map is shown (fixes display issues)
    setTimeout(() => {
      map.invalidateSize()
    }, 100)
  }, [map])

  return null
}

/**
 * Main map component for displaying small groups
 */
export function GroupMap({ className }: GroupMapProps) {
  const [mounted, setMounted] = useState(false)
  const [groups, setGroups] = useState<SmallGroup[]>([])
  const [loading, setLoading] = useState(true)

  // Only render map on client-side (Leaflet requires window object)
  useEffect(() => {
    setMounted(true)
  }, [])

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
    <div className={className}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        scrollWheelZoom={true}
        className="h-full w-full rounded-lg"
        zoomControl={true}
      >
        <MapController />
        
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
              <div className="p-2">
                <h3 className="font-semibold">{group.name}</h3>
                <p className="text-xs text-muted-foreground capitalize">{group.category}</p>
                <p className="text-sm mt-1">{group.schedule}</p>
                <p className="text-sm text-muted-foreground">{group.leader_name}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
