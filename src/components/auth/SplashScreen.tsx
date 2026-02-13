import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Plane } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated Background Circles */}
      <div className="absolute inset-0">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 2, opacity: 0.1 }}
          transition={{ duration: 2 }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#00f0ff] rounded-full blur-3xl"
        />
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 2, opacity: 0.1 }}
          transition={{ duration: 2, delay: 0.3 }}
          className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-[#0080ff] rounded-full blur-3xl"
        />
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, type: 'spring' }}
        className="relative z-10 mb-8"
      >
        <div className="relative">
          <div className="absolute inset-0 blur-2xl opacity-50 bg-[#00f0ff] rounded-full scale-150" />
          <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-8 rounded-3xl shadow-2xl">
            <Plane className="w-20 h-20 text-[#0a0e1a]" />
          </div>
        </div>
      </motion.div>

      {/* App Name */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-5xl text-white mb-3 relative z-10"
      >
        Sky<span className="text-[#00f0ff]">Drop</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-gray-400 text-lg relative z-10"
      >
        Доставка дронами за 15 хвилин
      </motion.p>

      {/* Loading Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-12 relative z-10"
      >
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="w-3 h-3 bg-[#00f0ff] rounded-full"
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}