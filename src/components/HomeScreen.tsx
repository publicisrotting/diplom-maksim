import { Search, Utensils, Laptop, ShoppingBag, Pill, Package, Scale, MapPin, Clock } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const categories = [
    { 
      icon: Utensils, 
      label: 'Food', 
      color: 'from-orange-500 to-red-500',
      image: 'https://images.unsplash.com/photo-1732988979046-bfb3602fcfdf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXN0JTIwZm9vZCUyMGRlbGl2ZXJ5fGVufDF8fHx8MTc2NDQzMDIxM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      icon: Laptop, 
      label: 'Electronics', 
      color: 'from-purple-500 to-pink-500',
      image: 'https://images.unsplash.com/photo-1717295248302-543d5a49091f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMGdhZGdldHN8ZW58MXx8fHwxNzY0MzUyMDA4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      icon: ShoppingBag, 
      label: 'Groceries', 
      color: 'from-green-500 to-emerald-500',
      image: 'https://images.unsplash.com/photo-1621244320421-cc9782f5ce28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm9jZXJ5JTIwdmVnZXRhYmxlc3xlbnwxfHx8fDE3NjQ0MTc2NTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    { 
      icon: Pill, 
      label: 'Medicine', 
      color: 'from-blue-500 to-cyan-500',
      image: 'https://images.unsplash.com/photo-1596522016734-8e6136fe5cfa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2luZSUyMHBoYXJtYWN5fGVufDF8fHx8MTc2NDQzMDIxM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
  ];

  const quickStats = [
    { icon: Clock, label: '15 min', sublabel: 'Delivery' },
    { icon: Scale, label: '15 kg', sublabel: 'Max Weight' },
    { icon: MapPin, label: '5 km', sublabel: 'Radius' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <h2 className="text-white mb-2">
          Hello, User 👋
        </h2>
        <p className="text-gray-400">What would you like to order today?</p>
      </div>

      {/* Search Bar */}
      <div className="px-6 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search for items..."
            className="w-full bg-[#141824] text-white pl-12 pr-4 py-4 rounded-2xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-6 mb-8">
        <div className="flex gap-3">
          {quickStats.map((stat, index) => (
            <div key={index} className="flex-1 bg-[#141824] rounded-2xl p-4 border border-[#00f0ff]/10">
              <stat.icon className="w-5 h-5 text-[#00f0ff] mb-2" />
              <p className="text-white">{stat.label}</p>
              <p className="text-gray-400 text-xs">{stat.sublabel}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="px-6 mb-8">
        <h3 className="text-white mb-4">Categories</h3>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category, index) => (
            <div
              key={index}
              onClick={() => onNavigate('order')}
              className="relative h-40 rounded-2xl overflow-hidden cursor-pointer group"
            >
              <ImageWithFallback
                src={category.image}
                alt={category.label}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-br opacity-20 group-hover:opacity-30 transition-opacity" 
                   style={{ backgroundImage: `linear-gradient(to bottom right, ${category.color})` }} />
              <div className="absolute bottom-4 left-4">
                <category.icon className="w-6 h-6 text-white mb-2" />
                <p className="text-white">{category.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order by Weight Option */}
      <div className="px-6 mb-6">
        <div 
          onClick={() => onNavigate('order')}
          className="bg-gradient-to-r from-[#141824] to-[#1a1f2e] rounded-2xl p-6 border border-[#00f0ff]/30 cursor-pointer hover:border-[#00f0ff] transition-colors"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Scale className="w-5 h-5 text-[#00f0ff]" />
                <h3 className="text-white">Order by Weight</h3>
              </div>
              <p className="text-gray-400 text-sm">Ship any item up to 15kg</p>
            </div>
            <Package className="w-8 h-8 text-[#00f0ff]" />
          </div>
        </div>
      </div>

      {/* Main CTA */}
      <div className="px-6">
        <button
          onClick={() => onNavigate('order')}
          className="w-full bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-5 rounded-2xl shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 transition-all duration-300 hover:scale-[1.02]"
        >
          Order Now
        </button>
      </div>
    </div>
  );
}
