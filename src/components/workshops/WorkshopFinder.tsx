import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { useGoogleMaps } from '../../hooks/useGoogleMaps'
import { workshops, type Workshop } from '../../data/workshops'

type LocationState = {
  lat: number
  lng: number
}

type Appointment = {
  id: string
  workshopId: string
  name: string
  date: string
  time: string
  issue: string
}

const defaultLocation: LocationState = { lat: -1.286389, lng: 36.817223 }

const toRadians = (value: number) => (value * Math.PI) / 180

const haversineKm = (a: LocationState, b: LocationState) => {
  const radius = 6371
  const dLat = toRadians(b.lat - a.lat)
  const dLng = toRadians(b.lng - a.lng)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng
  return 2 * radius * Math.asin(Math.sqrt(h))
}

const buildDirectionsUrl = (origin: LocationState, destination: LocationState) =>
  `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}`

type WorkshopFinderProps = {
  autoLocate?: boolean
}

export function WorkshopFinder({ autoLocate = false }: WorkshopFinderProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
  const { loaded, error } = useGoogleMaps(apiKey)
  const [userLocation, setUserLocation] = useState<LocationState>(defaultLocation)
  const [locationStatus, setLocationStatus] = useState('Using demo location.')
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [formState, setFormState] = useState({
    name: '',
    date: '',
    time: '',
    issue: '',
  })

  const mapRef = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const autoLocateTriggeredRef = useRef(false)

  const workshopsWithDistance = useMemo(() => {
    return workshops
      .map((workshop) => ({
        ...workshop,
        distanceKm: haversineKm(userLocation, { lat: workshop.lat, lng: workshop.lng }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [userLocation])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported in this browser.')
      return
    }
    setLocationStatus('Locating you...')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude })
        setLocationStatus('Showing workshops near you.')
      },
      () => {
        setLocationStatus('Unable to access location. Using demo location.')
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  useEffect(() => {
    if (!autoLocate || autoLocateTriggeredRef.current) return
    autoLocateTriggeredRef.current = true
    requestLocation()
  }, [autoLocate])

  useEffect(() => {
    if (!loaded || !mapRef.current) return
    if (!mapInstance.current) {
      mapInstance.current = new google.maps.Map(mapRef.current, {
        center: userLocation,
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
      })
    }
    mapInstance.current.setCenter(userLocation)
    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    const userMarker = new google.maps.Marker({
      map: mapInstance.current,
      position: userLocation,
      title: 'You are here',
      icon: {
        path: 'M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z',
        fillColor: '#2563eb',
        fillOpacity: 0.9,
        scale: 1.2,
        strokeColor: '#1d4ed8',
        strokeWeight: 1,
      },
    })
    markersRef.current.push(userMarker)

    workshopsWithDistance.forEach((workshop) => {
      markersRef.current.push(
        new google.maps.Marker({
          map: mapInstance.current ?? undefined,
          position: { lat: workshop.lat, lng: workshop.lng },
          title: workshop.name,
        }),
      )
    })
  }, [loaded, userLocation, workshopsWithDistance])

  const handleBooking = (workshop: Workshop) => {
    setSelectedWorkshop(workshop)
  }

  const submitBooking = () => {
    if (!selectedWorkshop) return
    if (!formState.name || !formState.date || !formState.time) return
    const appointment: Appointment = {
      id: `appointment-${Date.now()}`,
      workshopId: selectedWorkshop.id,
      name: formState.name,
      date: formState.date,
      time: formState.time,
      issue: formState.issue || 'General diagnostics',
    }
    setAppointments((prev) => [appointment, ...prev])
    setFormState({ name: '', date: '', time: '', issue: '' })
    setSelectedWorkshop(null)
  }

  return (
    <section className="mt-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-lg font-semibold">Nearby Workshops</h3>
          <p className="text-xs text-secondary">{locationStatus}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={requestLocation}>
          Use My Location
        </Button>
      </div>

      <Card className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-secondary">
          Google Maps
        </div>
        {error ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
            {error} Add `VITE_GOOGLE_MAPS_API_KEY` to enable the live map.
          </div>
        ) : (
          <div
            ref={mapRef}
            className="h-56 w-full rounded-2xl border border-subtle bg-slate-100"
          />
        )}
      </Card>

      <div className="grid gap-3">
        {workshopsWithDistance.map((workshop) => (
          <Card key={workshop.id} className="space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-semibold text-ink">{workshop.name}</div>
                <div className="text-xs text-slate-500">{workshop.address}</div>
              </div>
              <Badge tone="info">{workshop.distanceKm.toFixed(1)} km</Badge>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-slate-600">
              {workshop.specialties.map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-2 py-1">
                  {item}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{workshop.hours}</span>
              <span>Rating {workshop.rating.toFixed(1)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => handleBooking(workshop)}>
                Book Appointment
              </Button>
              <Button size="sm" variant="ghost" asChild>
                <a
                  href={buildDirectionsUrl(userLocation, {
                    lat: workshop.lat,
                    lng: workshop.lng,
                  })}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get Directions
                </a>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {selectedWorkshop ? (
        <Card className="space-y-3">
          <div className="text-sm font-semibold text-ink">
            Book {selectedWorkshop.name}
          </div>
          <div className="grid gap-2 text-sm">
            <input
              className="rounded-xl border border-subtle px-3 py-2 text-sm"
              placeholder="Your name"
              value={formState.name}
              onChange={(event) => setFormState({ ...formState, name: event.target.value })}
            />
            <input
              className="rounded-xl border border-subtle px-3 py-2 text-sm"
              type="date"
              value={formState.date}
              onChange={(event) => setFormState({ ...formState, date: event.target.value })}
            />
            <input
              className="rounded-xl border border-subtle px-3 py-2 text-sm"
              type="time"
              value={formState.time}
              onChange={(event) => setFormState({ ...formState, time: event.target.value })}
            />
            <textarea
              className="min-h-[80px] rounded-xl border border-subtle px-3 py-2 text-sm"
              placeholder="Describe the issue"
              value={formState.issue}
              onChange={(event) => setFormState({ ...formState, issue: event.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={submitBooking}>
              Confirm Booking
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedWorkshop(null)}>
              Cancel
            </Button>
          </div>
        </Card>
      ) : null}

      {appointments.length ? (
        <Card className="space-y-3">
          <div className="text-sm font-semibold text-ink">Upcoming Appointments</div>
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-xl border border-subtle bg-slate-50 p-3 text-xs text-slate-600"
            >
              <div className="font-semibold text-ink">
                {appointment.date} at {appointment.time}
              </div>
              <div className="text-slate-500">
                {workshops.find((item) => item.id === appointment.workshopId)?.name}
              </div>
              <div>{appointment.issue}</div>
            </div>
          ))}
        </Card>
      ) : null}
    </section>
  )
}
