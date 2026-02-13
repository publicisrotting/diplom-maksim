import { CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';

interface SuccessScreenProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SuccessScreen({ title, message, actionLabel, onAction }: SuccessScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0e1a] px-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="mb-8"
      >
        <div className="relative">
          <motion.div
            className="absolute inset-0 bg-green-400 blur-3xl opacity-50 rounded-full"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.7, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          />
          <div className="relative bg-gradient-to-br from-green-400 to-emerald-500 p-8 rounded-full">
            <CheckCircle className="w-20 h-20 text-white" />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-3xl text-white mb-3">{title}</h2>
        <p className="text-gray-400 mb-8 max-w-sm">{message}</p>

        {actionLabel && onAction && (
          <Button fullWidth size="lg" onClick={onAction} className="max-w-sm mx-auto">
            {actionLabel}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
