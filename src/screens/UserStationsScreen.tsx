import { useEffect, useMemo, useRef, useState } from 'react'
import { Clock, MapPin, Phone, Search, Star } from 'lucide-react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useGoogleMaps } from '../hooks/useGoogleMaps'
import { workshops, type Workshop } from '../data/workshops'

type LocationState = {
  lat: number
  lng: number
}

const defaultLocation: LocationState = { lat: -1.286389, lng: 36.817223 }

export function UserStationsScreen() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(workshops[0] ?? null)

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
  const { loaded, error } = useGoogleMaps(apiKey)

  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])

  const filteredWorkshops = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return workshops
    return workshops.filter((workshop) =>
      [workshop.name, workshop.address].some((value) => value.toLowerCase().includes(term)),
    )
  }, [searchTerm])

  useEffect(() => {
    if (!filteredWorkshops.length) {
      setSelectedWorkshop(null)
      return
    }
    if (!selectedWorkshop || !filteredWorkshops.some((item) => item.id === selectedWorkshop.id)) {
      setSelectedWorkshop(filteredWorkshops[0])
    }
  }, [filteredWorkshops, selectedWorkshop])

  useEffect(() => {
    if (!loaded || !mapRef.current) return
    if (!mapInstance.current) {
      mapInstance.current = new google.maps.Map(mapRef.current, {
        center: selectedWorkshop ? { lat: selectedWorkshop.lat, lng: selectedWorkshop.lng } : defaultLocation,
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
      })
    }

    const map = mapInstance.current
    if (selectedWorkshop) {
      map.setCenter({ lat: selectedWorkshop.lat, lng: selectedWorkshop.lng })
    }

    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    workshops.forEach((workshop) => {
      markersRef.current.push(
        new google.maps.Marker({
          map,
          position: { lat: workshop.lat, lng: workshop.lng },
          title: workshop.name,
        }),
      )
    })
  }, [loaded, selectedWorkshop])

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <div>
          <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Repair Stations</h2>
          <p className="mt-2 text-base text-secondary md:text-lg">Find the nearest repair center</p>
        </div>

        <Card className="mt-8 p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="h-11 w-full rounded-xl border border-subtle pl-11 pr-4 text-sm"
              placeholder="Search by name or address..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </Card>

        <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="space-y-4">
            {filteredWorkshops.length ? (
              filteredWorkshops.map((workshop, index) => (
                <Card
                  key={workshop.id}
                  className={`space-y-3 ${
                    selectedWorkshop?.id === workshop.id ? 'border-blue-200 shadow-soft' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-3 text-left"
                    onClick={() => setSelectedWorkshop(workshop)}
                  >
                    <div>
                      <div className="text-base font-semibold text-ink">{workshop.name}</div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-secondary">
                        <MapPin size={14} />
                        <span>{workshop.address}</span>
                      </div>
                    </div>
                    <Badge tone="info">{workshop.rating.toFixed(1)}</Badge>
                  </button>

                  <div className="flex items-center gap-2 text-xs text-secondary">
                    <Phone size={14} />
                    <span>+1 (415) 555-0{index + 40}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-secondary">
                    <Star size={14} className="text-amber-500" />
                    <span>{workshop.rating.toFixed(1)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge tone="success">{Math.max(4, 8 - index)} slots available</Badge>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-secondary">
                    <Clock size={14} />
                    <span>{workshop.hours}</span>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="text-sm text-secondary">No stations match your search.</Card>
            )}
          </div>

          <Card className="p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-secondary">Map View</div>
            {error ? (
              <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                {error} Add `VITE_GOOGLE_MAPS_API_KEY` to enable the live map.
              </div>
            ) : (
              <div
                ref={mapRef}
                className="mt-3 h-[420px] w-full rounded-2xl border border-subtle bg-slate-100"
              />
            )}
          </Card>
        </div>
      </section>
    </ScreenContainer>
  )
}
