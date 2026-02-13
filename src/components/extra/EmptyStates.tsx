import { Package, MessageCircle, MapPin, Bell } from 'lucide-react';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';

interface EmptyStateProps {
  type: 'orders' | 'messages' | 'addresses' | 'notifications';
  onAction?: () => void;
}

export function EmptyState({ type, onAction }: EmptyStateProps) {
  const states = {
    orders: {
      icon: Package,
      title: 'No Orders Yet',
      description: 'Start your first drone delivery today',
      actionLabel: 'Create Order',
      color: 'from-[#00f0ff] to-[#0080ff]',
    },
    messages: {
      icon: MessageCircle,
      title: 'No Messages',
      description: 'Your conversations will appear here',
      actionLabel: 'Contact Support',
      color: 'from-purple-500 to-pink-500',
    },
    addresses: {
      icon: MapPin,
      title: 'No Saved Addresses',
      description: 'Add your delivery locations for faster checkout',
      actionLabel: 'Add Address',
      color: 'from-green-500 to-emerald-500',
    },
    notifications: {
      icon: Bell,
      title: 'No Notifications',
      description: 'You're all caught up!',
      actionLabel: null,
      color: 'from-yellow-500 to-orange-500',
    },
  };

  const state = states[type];
  const StateIcon = state.icon;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 0.8 }}
        className="mb-6"
      >
        <div className="relative">
          <div className={`absolute inset-0 bg-gradient-to-br ${state.color} blur-3xl opacity-30 rounded-full`} />
          <div className={`relative bg-gradient-to-br ${state.color} p-8 rounded-3xl`}>
            <StateIcon className="w-16 h-16 text-white" />
          </div>
        </div>
      </motion.div>

      <h3 className="text-2xl text-white mb-2">{state.title}</h3>
      <p className="text-gray-400 mb-8 max-w-sm">{state.description}</p>

      {state.actionLabel && onAction && (
        <Button size="lg" onClick={onAction}>
          {state.actionLabel}
        </Button>
      )}
    </div>
  );
}
