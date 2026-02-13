import { Home, Package, Map, MessageCircle, User } from 'lucide-react';

interface BottomNavProps {
  activeScreen: string;
  onNavigate: (screen: string) => void;
}

export function BottomNav({ activeScreen, onNavigate }: BottomNavProps) {
  const navItems = [
    { icon: Home, label: 'Головна', screen: 'home' },
    { icon: Package, label: 'Замовлення', screen: 'order-history' },
    { icon: Map, label: 'Карта', screen: 'map' },
    { icon: MessageCircle, label: 'Повідомлення', screen: 'messages' },
    { icon: User, label: 'Профіль', screen: 'profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0a0e1a]/95 backdrop-blur-sm border-t border-[#00f0ff]/10 px-6 py-4 z-50">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = activeScreen === item.screen;
          return (
            <button
              key={item.screen}
              onClick={() => onNavigate(item.screen)}
              className="flex flex-col items-center gap-1 transition-all"
            >
              <div className={`p-2 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-[#00f0ff]/20' 
                  : 'bg-transparent'
              }`}>
                <item.icon 
                  className={`w-6 h-6 transition-colors ${
                    isActive 
                      ? 'text-[#00f0ff]' 
                      : 'text-gray-400'
                  }`}
                />
              </div>
              <span className={`text-xs transition-colors ${
                isActive 
                  ? 'text-[#00f0ff]' 
                  : 'text-gray-400'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}