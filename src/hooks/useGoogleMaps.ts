import { useEffect, useState } from 'react'

type MapsState = {
  loaded: boolean
  error?: string
}

const MAPS_SCRIPT_ID = 'google-maps-script'

export function useGoogleMaps(apiKey?: string): MapsState {
  const [state, setState] = useState<MapsState>({ loaded: false })

  useEffect(() => {
    if (!apiKey) {
      setState({ loaded: false, error: 'Missing Google Maps API key.' })
      return
    }

    if (document.getElementById(MAPS_SCRIPT_ID)) {
      if (window.google?.maps) {
        setState({ loaded: true })
      }
      return
    }

    const script = document.createElement('script')
    script.id = MAPS_SCRIPT_ID
    script.async = true
    script.defer = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.onload = () => setState({ loaded: true })
    script.onerror = () => setState({ loaded: false, error: 'Failed to load Google Maps.' })
    document.body.appendChild(script)
  }, [apiKey])

  return state
}
