export {}

declare global {
  interface Window {
    google?: typeof google
  }
}

declare namespace google.maps {
  class Map {
    constructor(mapDiv: HTMLElement, opts?: MapOptions)
    setCenter(latLng: LatLngLiteral): void
    setZoom(zoom: number): void
  }

  class Marker {
    constructor(opts?: MarkerOptions)
    setMap(map: Map | null): void
    setPosition(position: LatLngLiteral): void
  }

  interface LatLngLiteral {
    lat: number
    lng: number
  }

  interface MapOptions {
    center: LatLngLiteral
    zoom: number
    disableDefaultUI?: boolean
    zoomControl?: boolean
    styles?: Array<Record<string, unknown>>
  }

  interface MarkerOptions {
    map?: Map
    position?: LatLngLiteral
    title?: string
    icon?: string | MarkerIcon
  }

  interface MarkerIcon {
    path: string
    fillColor?: string
    fillOpacity?: number
    scale?: number
    strokeColor?: string
    strokeWeight?: number
  }
}
