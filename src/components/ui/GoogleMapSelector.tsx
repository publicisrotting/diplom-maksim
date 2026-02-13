import { useState, useEffect } from 'react';
import { MapPin, Search, Navigation } from 'lucide-react';
import { Button } from './Button';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface GoogleMapSelectorProps {
  onSelect: (location: { address: string; lat: number; lng: number }) => void;
  initialAddress?: string;
  placeholder?: string;
}

// Component to handle map clicks and updates
function LocationMarker({ 
  position, 
  setPosition, 
  onLocationSelect 
}: { 
  position: [number, number], 
  setPosition: (pos: [number, number]) => void,
  onLocationSelect: (lat: number, lng: number) => void 
}) {
  const map = useMap();

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationSelect(lat, lng);
    },
  });

  useEffect(() => {
    map.flyTo(position, map.getZoom());
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

export function GoogleMapSelector({ onSelect, initialAddress = '', placeholder = 'Пошук локації...' }: GoogleMapSelectorProps) {
  const [address, setAddress] = useState(initialAddress);
  const [position, setPosition] = useState<[number, number]>([50.4501, 30.5234]); // Default to Kyiv
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState('');

  // Get user location on mount
  useEffect(() => {
    handleGetCurrentLocation();

    // Listen for location from React Native
    const handleMessage = (event: MessageEvent) => {
        try {
            const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            if (data.type === 'LOCATION_UPDATE' && data.payload && data.payload.coords) {
                const { latitude, longitude } = data.payload.coords;
                setPosition([latitude, longitude]);
                // Automatically reverse geocode
                handleLocationSelect(latitude, longitude);
                setLoadingLocation(false);
            }
        } catch (e) {
            // ignore
        }
    };

    window.addEventListener('message', handleMessage);
    document.addEventListener('message', handleMessage as any);

    return () => {
        window.removeEventListener('message', handleMessage);
        document.removeEventListener('message', handleMessage as any);
    };
  }, []);

  const handleGetCurrentLocation = () => {
    setLoadingLocation(true);
    setError('');
    
    // Check if running in WebView
    if ((window as any).ReactNativeWebView) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'GET_LOCATION' }));
        // Set a timeout to fallback if no response
        setTimeout(() => {
             if (loadingLocation) {
                 // Fallback to browser geolocation if webview doesn't respond
                 getBrowserLocation();
             }
        }, 2000);
        return;
    }

    getBrowserLocation();
  };

  const getBrowserLocation = () => {
    if (!navigator.geolocation) {
      setError('Геолокація не підтримується');
      setLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition([latitude, longitude]);
        handleLocationSelect(latitude, longitude);
        setLoadingLocation(false);
      },
      (err) => {
        console.error('Error getting location:', err);
        setError('Не вдалося отримати локацію. Перевірте дозволи.');
        setLoadingLocation(false);
      }
    );
  };

  const handleManualSubmit = () => {
    if (address) {
      setError('');
      setLoadingSearch(true);
      // Attempt to geocode using Nominatim (OpenStreetMap)
      // Restricted to Ukraine (countrycodes=ua) to improve accuracy
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&accept-language=uk&countrycodes=ua&addressdetails=1&limit=5`)
        .then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then(data => {
            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                setPosition([lat, lon]);
                
                // Construct a better display address
                const displayName = data[0].display_name;
                
                onSelect({
                    address: displayName,
                    lat,
                    lng: lon
                });
                setAddress(displayName);
            } else {
                setError('Адресу не знайдено. Спробуйте вказати місто та вулицю.');
                 onSelect({
                    address,
                    lat: position[0],
                    lng: position[1]
                });
            }
        })
        .catch((err) => {
             console.error('Geocoding error:', err);
             setError('Помилка пошуку адреси. Перевірте з\'єднання.');
             onSelect({
                address,
                lat: position[0],
                lng: position[1]
            });
        })
        .finally(() => {
            setLoadingSearch(false);
        });
    }
  };

  const handleLocationSelect = async (lat: number, lng: number) => {
      // Reverse geocode using Nominatim
      try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=uk`);
          const data = await response.json();
          if (data && data.display_name) {
              setAddress(data.display_name);
              onSelect({
                  address: data.display_name,
                  lat,
                  lng
              });
          } else {
              onSelect({
                  address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                  lat,
                  lng
              });
          }
      } catch (error) {
          console.error("Reverse geocoding error:", error);
          // Don't show error to user here as lat/lng is still valid
          onSelect({
              address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
              lat,
              lng
          });
      }
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#141824] text-white pl-12 pr-4 py-4 rounded-2xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none transition-colors"
        />
        <button 
            onClick={handleManualSubmit}
            disabled={loadingSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#00f0ff]/10 text-[#00f0ff] px-3 py-1.5 rounded-lg text-sm hover:bg-[#00f0ff]/20 disabled:opacity-50"
        >
            {loadingSearch ? 'Пошук...' : 'Підтвердити'}
        </button>
      </div>

      {/* Map Container */}
      <div className="relative h-64 bg-[#141824] rounded-2xl overflow-hidden border border-[#00f0ff]/20 z-0">
         <MapContainer 
            center={position} 
            zoom={13} 
            className="w-full h-full z-0"
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <LocationMarker 
                position={position} 
                setPosition={setPosition}
                onLocationSelect={handleLocationSelect}
            />
          </MapContainer>
        
        {error && (
            <div className="absolute top-4 left-4 right-4 bg-red-500/90 text-white text-xs p-2 rounded-lg z-[400] text-center">
                {error}
            </div>
        )}

        <div className="absolute bottom-4 right-4 z-[400]">
            <Button 
                size="sm" 
                onClick={handleGetCurrentLocation}
                disabled={loadingLocation}
                icon={<Navigation className={`w-4 h-4 ${loadingLocation ? 'animate-spin' : ''}`} />}
            >
                {loadingLocation ? 'Визначення...' : 'Поточна локація'}
            </Button>
        </div>
      </div>
    </div>
  );
}
