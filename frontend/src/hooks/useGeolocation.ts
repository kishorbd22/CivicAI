import { useState, useCallback, useRef } from 'react';

export interface Location {
  latitude: number;
  longitude: number;
}

interface GeolocationState {
  location: Location | null;
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    loading: false,
    error: null,
  });

  const requestIdRef = useRef(0);

  const getLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by your browser. Please use a modern browser with location services.',
        loading: false,
      }));
      return;
    }

    const currentRequestId = ++requestIdRef.current;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Ignore if a newer request was already started
        if (currentRequestId !== requestIdRef.current) return;

        setState({
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          loading: false,
          error: null,
        });
      },
      (error) => {
        if (currentRequestId !== requestIdRef.current) return;

        let message: string;

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message =
              'Location access denied. Please allow location permissions in your browser settings and try again.';
            break;
          case error.POSITION_UNAVAILABLE:
            message =
              'Location information is unavailable. Please check your device GPS or network connection and try again.';
            break;
          case error.TIMEOUT:
            message =
              'Location request timed out. Please try again.';
            break;
          default:
            message =
              'Failed to detect your location. Please check your settings and try again.';
        }

        setState({
          location: null,
          loading: false,
          error: message,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }, []);

  const clearLocation = useCallback(() => {
    setState({
      location: null,
      loading: false,
      error: null,
    });
  }, []);

  return {
    location: state.location,
    loading: state.loading,
    error: state.error,
    getLocation,
    clearLocation,
  };
}