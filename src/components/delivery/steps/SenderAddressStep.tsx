import { MapPin, Home, Briefcase, Plus, ArrowLeft } from 'lucide-react';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useState, useEffect } from 'react';
import { GoogleMapSelector } from '../../ui/GoogleMapSelector';

interface SenderAddressStepProps {
  data: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export function SenderAddressStep({ data, onNext, onBack }: SenderAddressStepProps) {
  const [mode, setMode] = useState<'saved' | 'new'>('saved');
  const [selectedSavedId, setSelectedSavedId] = useState('');
  const [newAddress, setNewAddress] = useState<{ address: string; lat?: number; lng?: number } | null>(
    data.senderAddress?.address ? data.senderAddress : null
  );
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserAddresses();
  }, []);

  const fetchUserAddresses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) throw new Error('Failed to fetch user addresses');

      const userData = await response.json();
      
      if (userData.addresses && Array.isArray(userData.addresses)) {
        const mappedAddresses = userData.addresses.map((addr: any) => ({
          id: addr._id,
          label: addr.label,
          address: addr.address,
          // Simple logic to map icons
          icon: addr.label.toLowerCase().includes('дім') || addr.label.toLowerCase().includes('home') ? Home : 
                addr.label.toLowerCase().includes('робота') || addr.label.toLowerCase().includes('work') ? Briefcase : MapPin,
          city: '', // Backend doesn't store city separately yet
          lat: addr.lat,
          lng: addr.lng
        }));
        setSavedAddresses(mappedAddresses);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (mode === 'saved' && selectedSavedId) {
      const addr = savedAddresses.find(a => a.id === selectedSavedId);
      if (addr) {
        onNext({ 
          senderAddress: {
            address: addr.address,
            lat: addr.lat,
            lng: addr.lng
          }
        });
      }
    } else if (mode === 'new' && newAddress) {
      onNext({ senderAddress: newAddress });
    }
  };

  return (
    <div className="min-h-screen pb-32">
      <div className="px-6 py-6">
        <button onClick={onBack} className="text-[#00f0ff] mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <h1 className="text-3xl text-white mb-2">Адреса відправника</h1>
        <p className="text-gray-400 mb-8">Звідки забрати посилку?</p>

        {mode === 'saved' ? (
          <div className="space-y-4">
            {loading ? (
              <p className="text-gray-400">Завантаження адрес...</p>
            ) : savedAddresses.length > 0 ? (
              savedAddresses.map((addr) => {
                const AddrIcon = addr.icon;
                return (
                  <Card
                    key={addr.id}
                    variant={selectedSavedId === addr.id ? 'gradient' : 'default'}
                    padding="md"
                    onClick={() => setSelectedSavedId(addr.id)}
                    hoverable
                    className={selectedSavedId === addr.id ? 'border-[#00f0ff]' : ''}
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-[#00f0ff]/20 p-3 rounded-xl">
                        <AddrIcon className="w-5 h-5 text-[#00f0ff]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white mb-1">{addr.label}</p>
                        <p className="text-gray-300 text-sm">{addr.address}</p>
                        {addr.city && <p className="text-gray-400 text-sm">{addr.city}</p>}
                      </div>
                      {selectedSavedId === addr.id && (
                        <div className="w-6 h-6 bg-[#00f0ff] rounded-full flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 bg-[#0a0e1a] rounded-full" />
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })
            ) : (
              <p className="text-gray-400">Немає збережених адрес.</p>
            )}

            <Card 
                variant="outlined" 
                padding="md" 
                hoverable 
                onClick={() => setMode('new')}
            >
              <div className="flex items-center gap-4 text-[#00f0ff]">
                <Plus className="w-5 h-5" />
                <p>Додати нову адресу</p>
              </div>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            <GoogleMapSelector 
                onSelect={(loc) => setNewAddress(loc)}
                initialAddress={newAddress?.address}
            />
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 p-3">
        <Button
          fullWidth
          size="sm"
          onClick={handleContinue}
          disabled={mode === 'saved' ? !selectedSavedId : !newAddress}
        >
          Продовжити
        </Button>
      </div>
    </div>
  );
}