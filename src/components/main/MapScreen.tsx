import { MapPin, Cloud, Navigation, Layers, Search, Sun, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, CloudFog, Wind, Droplets, Gauge, Eye, Thermometer, Shield, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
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

// Custom icons
const createHubIcon = (active: boolean) => L.divIcon({
  className: 'custom-hub-icon',
  html: `<div style="position: relative; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;">
           <div style="position: absolute; inset: 0; background-color: ${active ? '#00f0ff' : '#4b5563'}; opacity: 0.5; border-radius: 9999px; filter: blur(8px);"></div>
           <div style="position: relative; background-color: ${active ? '#00f0ff' : '#4b5563'}; padding: 6px; border-radius: 9999px; border: 2px solid rgba(255,255,255,0.2);">
             <div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>
           </div>
         </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export function MapScreen() {
  const [selectedLayer, setSelectedLayer] = useState('delivery');
  const [weather, setWeather] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([50.4501, 30.5234]); // Kyiv center

  const [droneHubs, setDroneHubs] = useState<any[]>([]);
  const [restrictedZones, setRestrictedZones] = useState<any[]>([]);

  // Function to generate mock data based on location
  const generateLocalData = (lat: number, lng: number) => {
    // Generate hubs around the user
    const newHubs = [
      { id: 1, name: 'Центральний Хаб', lat: lat + 0.002, lng: lng + 0.002, active: true },
      { id: 2, name: 'Районний Хаб', lat: lat - 0.003, lng: lng - 0.003, active: true },
      { id: 3, name: 'Запасний Хаб', lat: lat + 0.004, lng: lng - 0.002, active: false },
    ];

    // Generate zones around the user
    const newZones = [
      { id: 1, name: 'Урядовий квартал', lat: lat + 0.005, lng: lng + 0.005, type: 'forbidden', radius: 800 },
      { id: 2, name: 'Приватний сектор', lat: lat - 0.004, lng: lng + 0.004, type: 'restricted', radius: 500 },
      { id: 3, name: 'Промислова зона', lat: lat - 0.006, lng: lng - 0.006, type: 'allowed', radius: 1000 },
    ];

    setDroneHubs(newHubs);
    setRestrictedZones(newZones);
  };

  useEffect(() => {
    // Generate initial data for default center (Kyiv)
    generateLocalData(50.4501, 30.5234);
  }, []);

  useEffect(() => {
    // Listen for location from React Native
    const handleMessage = (event: MessageEvent) => {
        try {
            const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            if (data.type === 'LOCATION_UPDATE' && data.payload && data.payload.coords) {
                const { latitude, longitude } = data.payload.coords;
                setMapCenter([latitude, longitude]);
                
                // Regenerate data for new location
                generateLocalData(latitude, longitude);

                setWeatherLoading(true);
                const API_KEY = '6a21c24917638beda71195ab1c87d77a';
                fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=ua`
                ).then(res => {
                    if (!res.ok) throw new Error('Failed');
                    return res.json();
                }).then(data => {
                    setWeather(data);
                    setWeatherLoading(false);
                }).catch(err => {
                    console.log('Native location weather fetch failed', err);
                    setWeatherLoading(false);
                });
            }
        } catch (e) {
            // ignore
        }
    };

    window.addEventListener('message', handleMessage);
    document.addEventListener('message', handleMessage as any);

    if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'GET_LOCATION' }));
    }

    fetchWeather();

    return () => {
        window.removeEventListener('message', handleMessage);
        document.removeEventListener('message', handleMessage as any);
    };
  }, []);

  const fetchWeather = () => {
    setWeatherLoading(true);
    setWeatherError('');

    const fetchByCoords = async (lat: number, lon: number) => {
      setMapCenter([lat, lon]);
      try {
        const API_KEY = '6a21c24917638beda71195ab1c87d77a';
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ua`
        );
        
        if (!response.ok) {
          throw new Error('Не вдалося отримати дані про погоду');
        }

        const data = await response.json();
        setWeather(data);
      } catch (err) {
        console.log('Weather fetch failed, using mock data:', err);
        setWeather({
          main: { temp: 22, humidity: 65, pressure: 1012, feels_like: 21 },
          weather: [{ id: 800, description: 'ясне небо' }],
          wind: { speed: 4.5 },
          visibility: 10000
        });
      } finally {
        setWeatherLoading(false);
      }
    };

    if (!navigator.geolocation) {
      fetchByCoords(50.4501, 30.5234);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchByCoords(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.log("Геолокація недоступна, використовуємо Київ за замовчуванням");
        fetchByCoords(50.4501, 30.5234);
      }
    );
  };

  const getWeatherIcon = (weatherId: number, className = "w-5 h-5") => {
    if (weatherId >= 200 && weatherId < 300) return <CloudLightning className={`${className} text-yellow-400`} />;
    if (weatherId >= 300 && weatherId < 400) return <CloudDrizzle className={`${className} text-blue-400`} />;
    if (weatherId >= 500 && weatherId < 600) return <CloudRain className={`${className} text-blue-500`} />;
    if (weatherId >= 600 && weatherId < 700) return <CloudSnow className={`${className} text-white`} />;
    if (weatherId >= 700 && weatherId < 800) return <CloudFog className={`${className} text-gray-400`} />;
    if (weatherId === 800) return <Sun className={`${className} text-yellow-500`} />;
    return <Cloud className={`${className} text-gray-400`} />;
  };

  const getWeatherAdvice = (weatherId: number) => {
    if (weatherId >= 200 && weatherId < 600) return 'Можливі затримки через погоду';
    if (weatherId >= 600 && weatherId < 700) return 'Ускладнені умови доставки';
    if (weatherId === 800 || (weatherId > 800 && weatherId < 805)) return 'Ідеальні умови для доставки';
    return 'Хороші умови для доставки';
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <h2 className="text-white mb-4">Карта доставки</h2>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Пошук локації..."
            className="w-full bg-[#141824] text-white pl-12 pr-4 py-3 rounded-xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none"
          />
        </div>
      </div>

      {/* Map Container */}
      <div className="px-6 mb-6">
        <div className="relative h-96 rounded-3xl overflow-hidden border border-[#00f0ff]/20 z-0">
          <MapContainer 
            center={mapCenter} 
            zoom={13} 
            className="w-full h-full z-0"
            zoomControl={false}
          >
            <MapUpdater center={mapCenter} />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Drone Hubs */}
            {selectedLayer === 'delivery' && droneHubs.map((hub) => (
              <Marker 
                key={hub.id} 
                position={[hub.lat, hub.lng]} 
                icon={createHubIcon(hub.active)}
              >
                <Popup className="custom-popup">
                  <div className="text-center p-2">
                    <h3 className="font-bold text-gray-900">{hub.name}</h3>
                    <p className={`text-xs font-semibold ${hub.active ? 'text-blue-500' : 'text-gray-500'}`}>
                      {hub.active ? 'Активний' : 'Неактивний'}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Restricted Zones */}
            {selectedLayer === 'zones' && restrictedZones.map((zone) => (
              <Circle
                key={zone.id}
                center={[zone.lat, zone.lng]}
                radius={zone.radius}
                pathOptions={{
                  color: zone.type === 'forbidden' ? '#ef4444' : zone.type === 'restricted' ? '#f97316' : '#22c55e',
                  fillColor: zone.type === 'forbidden' ? '#ef4444' : zone.type === 'restricted' ? '#f97316' : '#22c55e',
                  fillOpacity: 0.2
                }}
              >
                <Popup>
                  <div className="text-center p-2">
                    <h3 className="font-bold text-gray-900">{zone.name}</h3>
                    <p className={`text-xs font-semibold ${
                      zone.type === 'forbidden' ? 'text-red-500' : 
                      zone.type === 'restricted' ? 'text-orange-500' : 
                      'text-green-500'
                    }`}>
                      {zone.type === 'forbidden' ? 'Польоти заборонено' : 
                       zone.type === 'restricted' ? 'Обмежений доступ' : 
                       'Вільна зона'}
                    </p>
                  </div>
                </Popup>
              </Circle>
            ))}

            {/* Active Drone Animation - Mocked as a marker moving would be complex, simplified as a static marker for now or use a custom component */}
          </MapContainer>

          {/* Layer Toggle */}
          <div className="absolute top-4 right-4 flex gap-2 z-[400]">
            <button
              onClick={() => setSelectedLayer('delivery')}
              className={`p-2 rounded-lg transition-colors ${
                selectedLayer === 'delivery'
                  ? 'bg-[#00f0ff] text-[#0a0e1a]'
                  : 'bg-[#141824]/90 text-gray-400 hover:bg-[#141824]'
              }`}
            >
              <MapPin className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedLayer('weather')}
              className={`p-2 rounded-lg transition-colors ${
                selectedLayer === 'weather'
                  ? 'bg-[#00f0ff] text-[#0a0e1a]'
                  : 'bg-[#141824]/90 text-gray-400 hover:bg-[#141824]'
              }`}
            >
              <Cloud className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedLayer('zones')}
              className={`p-2 rounded-lg transition-colors ${
                selectedLayer === 'zones'
                  ? 'bg-[#00f0ff] text-[#0a0e1a]'
                  : 'bg-[#141824]/90 text-gray-400 hover:bg-[#141824]'
              }`}
            >
              <Layers className="w-5 h-5" />
            </button>
          </div>

          {/* My Location Button */}
          <button 
            onClick={fetchWeather}
            className="absolute bottom-4 right-4 bg-[#00f0ff] p-3 rounded-full shadow-lg z-[400] hover:bg-[#00d0df] transition-colors"
          >
            <Navigation className="w-5 h-5 text-[#0a0e1a]" />
          </button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="px-6 space-y-3">
        {selectedLayer === 'weather' ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
             {weatherLoading ? (
                 <div className="flex justify-center py-8">
                     <div className="w-8 h-8 border-4 border-[#00f0ff] border-t-transparent rounded-full animate-spin" />
                 </div>
             ) : weatherError ? (
                 <Card variant="outlined" padding="md" className="border-red-500/50">
                     <p className="text-red-400 text-center">{weatherError}</p>
                     <button onClick={fetchWeather} className="w-full mt-3 bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg text-sm transition-colors">
                         Спробувати ще раз
                     </button>
                 </Card>
             ) : weather ? (
                 <>
                    {/* Detailed Weather Cards */}
                    <Card variant="gradient" padding="lg" className="relative overflow-hidden">
                        {/* Main Weather Info */}
                        <div className="flex items-center justify-between mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <MapPin className="w-4 h-4 text-[#00f0ff]" />
                                <h2 className="text-lg text-white font-semibold">{weather.name}</h2>
                            </div>
                            <p className="text-gray-400 text-sm mb-2">{new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                            <h3 className="text-4xl text-white font-bold mb-2">{Math.round(weather.main.temp)}°C</h3>
                            <p className="text-[#00f0ff] capitalize">{weather.weather[0].description}</p>
                        </div>
                        <div className="p-2 bg-[#0a0e1a]/20 rounded-2xl backdrop-blur-sm">
                            {getWeatherIcon(weather.weather[0].id, "w-16 h-16")} 
                        </div>
                        </div>
                        
                        {/* Grid of details */}
                        <div className="grid grid-cols-2 gap-3">
                        <div className="bg-[#0a0e1a]/30 p-3 rounded-xl flex items-center gap-3">
                            <div className="bg-[#0a0e1a]/30 p-2 rounded-lg">
                                <Wind className="w-5 h-5 text-gray-400" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-xs">Вітер</p>
                                <p className="text-white text-sm">{weather.wind.speed} м/с</p>
                            </div>
                        </div>
                        <div className="bg-[#0a0e1a]/30 p-3 rounded-xl flex items-center gap-3">
                            <div className="bg-[#0a0e1a]/30 p-2 rounded-lg">
                                <Droplets className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-xs">Вологість</p>
                                <p className="text-white text-sm">{weather.main.humidity}%</p>
                            </div>
                        </div>
                        <div className="bg-[#0a0e1a]/30 p-3 rounded-xl flex items-center gap-3">
                            <div className="bg-[#0a0e1a]/30 p-2 rounded-lg">
                                <Gauge className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-xs">Тиск</p>
                                <p className="text-white text-sm">{weather.main.pressure} гПа</p>
                            </div>
                        </div>
                        <div className="bg-[#0a0e1a]/30 p-3 rounded-xl flex items-center gap-3">
                            <div className="bg-[#0a0e1a]/30 p-2 rounded-lg">
                                <Thermometer className="w-5 h-5 text-red-400" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-xs">Відчувається</p>
                                <p className="text-white text-sm">{Math.round(weather.main.feels_like)}°C</p>
                            </div>
                        </div>
                        </div>
                    </Card>
                    
                    <Card variant="default" padding="md">
                        <div className="flex items-center gap-3">
                        <Eye className="w-5 h-5 text-yellow-400" />
                        <div className="flex-1">
                            <p className="text-white mb-1">Видимість</p>
                            <p className="text-gray-400 text-sm">{(weather.visibility / 1000).toFixed(1)} км</p>
                        </div>
                        </div>
                    </Card>
                 </>
             ) : null}
          </motion.div>
        ) : selectedLayer === 'zones' ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
             {restrictedZones.map(zone => (
               <Card key={zone.id} variant="outlined" padding="md" className={`
                 ${zone.type === 'forbidden' ? 'border-red-500/30 bg-red-500/5' : 
                   zone.type === 'restricted' ? 'border-orange-500/30 bg-orange-500/5' : 
                   'border-green-500/30 bg-green-500/5'}
               `}>
                 <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-lg ${
                     zone.type === 'forbidden' ? 'bg-red-500/10' : 
                     zone.type === 'restricted' ? 'bg-orange-500/10' : 
                     'bg-green-500/10'
                   }`}>
                     {zone.type === 'forbidden' ? <Shield className={`w-5 h-5 ${zone.type === 'forbidden' ? 'text-red-400' : ''}`} /> :
                      zone.type === 'restricted' ? <AlertTriangle className="w-5 h-5 text-orange-400" /> :
                      <Layers className="w-5 h-5 text-green-400" />}
                   </div>
                   <div>
                     <p className="text-white font-medium">{zone.name}</p>
                     <p className="text-gray-400 text-xs">
                       {zone.type === 'forbidden' ? 'Польоти заборонено' : 
                        zone.type === 'restricted' ? 'Обмежений доступ' : 
                        'Вільна зона'}
                     </p>
                   </div>
                 </div>
               </Card>
             ))}
          </motion.div>
        ) : (
          <>
            <Card variant="default" padding="md">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <div className="flex-1">
                  <p className="text-white mb-1">3 активних дрони поруч</p>
                  <p className="text-gray-400 text-sm">Доставка доступна у вашому районі</p>
                </div>
              </div>
            </Card>

            <Card variant="default" padding="md">
              <div className="flex items-center gap-3">
                {weatherLoading ? (
                  <div className="w-5 h-5 border-2 border-[#00f0ff] border-t-transparent rounded-full animate-spin" />
                ) : weather ? (
                  getWeatherIcon(weather.weather[0].id)
                ) : (
                  <Cloud className="w-5 h-5 text-gray-400" />
                )}
                <div className="flex-1">
                  <p className="text-white mb-1">
                    {weatherLoading ? 'Завантаження...' : weatherError ? 'Помилка погоди' : weather ? `Погода: ${weather.weather[0].description}, ${Math.round(weather.main.temp)}°C` : 'Погода недоступна'}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {weather ? getWeatherAdvice(weather.weather[0].id) : weatherError || 'Увімкніть геолокацію'}
                  </p>
                </div>
              </div>
            </Card>

            <Card variant="outlined" padding="md">
              <p className="text-gray-400 text-sm mb-2">Зона покриття</p>
              <p className="text-white">Ваша адреса входить у 5км зону доставки</p>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
