import { Zap } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1697908835293-a18e6b23896a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdXR1cmlzdGljJTIwZHJvbmUlMjBuaWdodHxlbnwxfHx8fDE3NjQ0MzAxMDh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a]/90 via-[#0a0e1a]/80 to-[#0a0e1a]" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-end pb-12 px-6">
        {/* Icon */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 blur-2xl opacity-50 bg-[#00f0ff] rounded-full scale-150" />
          <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-6 rounded-3xl shadow-2xl">
            <Zap className="w-16 h-16 text-[#0a0e1a]" />
          </div>
        </div>
        
        {/* Title */}
        <h1 className="text-center mb-4 text-white">
          Sky<span className="text-[#00f0ff]">Drop</span>
        </h1>
        
        {/* Description */}
        <p className="text-center text-gray-300 mb-2 max-w-sm">
          Lightning-fast drone delivery
        </p>
        <p className="text-center text-gray-400 mb-12 max-w-sm">
          Get your items delivered in 15 minutes or less with our autonomous drone fleet
        </p>
        
        {/* CTA Button */}
        <button
          onClick={onGetStarted}
          className="w-full max-w-sm bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] py-4 rounded-2xl shadow-lg hover:shadow-[#00f0ff]/50 transition-all duration-300 hover:scale-105"
        >
          Get Started
        </button>
        
        {/* Feature Pills */}
        <div className="flex gap-4 mt-8">
          <div className="px-4 py-2 rounded-full bg-[#141824]/80 backdrop-blur-sm border border-[#00f0ff]/20">
            <p className="text-[#00f0ff] text-sm">15 min delivery</p>
          </div>
          <div className="px-4 py-2 rounded-full bg-[#141824]/80 backdrop-blur-sm border border-[#00f0ff]/20">
            <p className="text-[#00f0ff] text-sm">Up to 15kg</p>
          </div>
        </div>
      </div>
    </div>
  );
}
