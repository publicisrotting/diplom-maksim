import { Plane } from 'lucide-react';
import { motion } from 'motion/react';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0e1a]">
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0, -5, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="mb-8"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-[#00f0ff] blur-3xl opacity-50 rounded-full" />
          <div className="relative bg-gradient-to-br from-[#00f0ff] to-[#0080ff] p-8 rounded-3xl">
            <Plane className="w-16 h-16 text-white" />
          </div>
        </div>
      </motion.div>

      <p className="text-white text-lg mb-4">{message}</p>

      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-3 h-3 bg-[#00f0ff] rounded-full"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
}
