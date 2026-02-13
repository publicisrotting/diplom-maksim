import { Search, Bot, Headphones, AlertCircle, Package, MapPin, Clock, Plus, User, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { GoogleMapSelector } from '../ui/GoogleMapSelector';
import { useState, useEffect, useRef } from 'react';

interface MessagesScreenProps {
  onNavigate: (screen: string) => void;
}

interface Message {
  sender: 'user' | 'admin' | 'ai';
  content: string;
  timestamp: string;
}

interface Ticket {
  _id: string;
  subject: string;
  status: 'open' | 'closed' | 'in_progress';
  messages: Message[];
  userId: {
    _id: string;
    fullName: string;
    email: string;
  };
  updatedAt: string;
}

export function MessagesScreen({ onNavigate }: MessagesScreenProps) {
  const [selectedChat, setSelectedChat] = useState<string | null>(null); // 'ai' or ticketId
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Address Modal State
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState<{address: string, lat: number, lng: number} | null>(null);
  const [addressDetails, setAddressDetails] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchTickets();
    fetchCurrentUser();
    fetchActiveOrder();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: { token: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(response.statusText);
      const data = await response.json();
      setCurrentUser(data);
    } catch (err) { console.error(err); }
  };

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/tickets`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error(response.statusText);
      const data = await response.json();
      if (Array.isArray(data)) {
        setTickets(data);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error(err);
      setTickets([]);
    }
  };

  const fetchActiveOrder = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries`, {
        headers: {
          token: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error(response.statusText);
      const data = await response.json();
      if (Array.isArray(data)) {
        const active = data.find((d: any) => 
          ['pending', 'finding_drone', 'pickup', 'in_transit'].includes(d.status)
        );
        setActiveOrder(active);
      }
    } catch (err) {
      console.error("Error fetching active order:", err);
    }
  };

  const handleCreateTicket = async (subject?: string, initialMessage?: string) => {
    const finalSubject = subject || newTicketSubject;
    if (!finalSubject.trim()) return;

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: finalSubject,
          message: initialMessage || 'Чат розпочато',
          history: selectedChat === 'ai' ? messages : undefined
        }),
      });

      if (response.ok) {
        const ticket = await response.json();
        setTickets([ticket, ...tickets]);
        setCreatingTicket(false);
        setNewTicketSubject('');
        handleSelectTicket(ticket);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAddress = async () => {
    if (!activeOrder || !newAddress) return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/deliveries/${activeOrder._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`
        },
        body: JSON.stringify({
          recipientAddress: {
            address: newAddress.address,
            lat: newAddress.lat,
            lng: newAddress.lng,
            details: addressDetails
          }
        })
      });
      
      if (response.ok) {
        const updatedOrder = await response.json();
        setActiveOrder(updatedOrder);
        setShowAddressModal(false);
        setNewAddress(null);
        setAddressDetails('');
        handleSendMessage(`Адресу доставки змінено на: ${newAddress.address}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickAction = (actionId: string) => {
    if (!activeOrder) {
      // If no active order, maybe just open AI chat or general support
      handleSelectAI();
      setTimeout(() => {
        handleSendMessage("У мене немає активного замовлення, але я хочу запитати про послуги.");
      }, 500);
      return;
    }

    if (actionId === 'address') {
      setAddressDetails(activeOrder.recipientAddress?.details || '');
      setShowAddressModal(true);
      return;
    }

    let subject = '';
    let message = '';

    switch (actionId) {
      case 'lost':
        subject = `Загублено замовлення #${activeOrder.trackingNumber}`;
        message = `Моє замовлення #${activeOrder.trackingNumber} загублено. Прошу допомогти знайти.`;
        break;
      case 'delay':
        subject = `Затримка замовлення #${activeOrder.trackingNumber}`;
        message = `Моє замовлення #${activeOrder.trackingNumber} затримується. Коли очікувати доставку?`;
        break;
      case 'address':
        subject = `Зміна адреси для #${activeOrder.trackingNumber}`;
        message = `Хочу змінити адресу доставки для замовлення #${activeOrder.trackingNumber}.`;
        break;
      case 'track':
        subject = `Де замовлення #${activeOrder.trackingNumber}?`;
        message = `Підкажіть статус мого замовлення #${activeOrder.trackingNumber}.`;
        break;
    }

    handleCreateTicket(subject, message);
  };

  const handleSelectTicket = (ticket: Ticket) => {
    setSelectedChat(ticket._id);
    setMessages(ticket.messages);
  };

  const handleSelectAI = () => {
    setSelectedChat('ai');
    setMessages([{
      sender: 'ai',
      content: 'Привіт! Я ваш AI асистент SkyDrop. Чим можу допомогти?',
      timestamp: new Date().toISOString()
    }]);
  };

  const handleSendMessage = async (customContent?: string) => {
    const content = customContent || inputText;
    if (!content.trim()) return;

    const newMessage: Message = {
      sender: (currentUser?.role === 'admin' || currentUser?.role === 'owner') && selectedChat !== 'ai' ? 'admin' : 'user',
      content: content,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMessage]);
    if (!customContent) setInputText('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (selectedChat === 'ai') {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/support/ai-chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: newMessage.content }),
        });
        
        const data = await response.json();
        if (data.reply) {
          setMessages(prev => [...prev, {
            sender: 'ai',
            content: data.reply,
            timestamp: new Date().toISOString()
          }]);
        } else {
          console.error('AI Error:', data);
          setMessages(prev => [...prev, {
            sender: 'ai',
            content: 'Вибачте, сталася помилка при з\'єднанні з AI. Спробуйте пізніше або зверніться до оператора.',
            timestamp: new Date().toISOString()
          }]);
        }
      } else {
        // Ticket message
        const response = await fetch(`${import.meta.env.VITE_API_URL}/support/tickets/${selectedChat}/message`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: newMessage.content }),
        });

        if (response.ok) {
          const updatedTicket = await response.json();
          // Update tickets list locally
          setTickets(prev => prev.map(t => t._id === updatedTicket._id ? updatedTicket : t));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!selectedChat || selectedChat === 'ai') return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/tickets/${selectedChat}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'closed' }),
      });

      if (response.ok) {
        setTickets(prev => prev.map(t => t._id === selectedChat ? { ...t, status: 'closed' } : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getOrderStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Очікує підтвердження';
      case 'finding_drone': return 'Пошук дрона';
      case 'pickup': return 'Дрон прямує до відправника';
      case 'in_transit': return 'В дорозі';
      case 'delivered': return 'Доставлено';
      case 'cancelled': return 'Скасовано';
      default: return status;
    }
  };

  if (selectedChat) {
    const isAI = selectedChat === 'ai';
    const currentTicket = tickets.find(t => t._id === selectedChat);
    const title = isAI ? 'AI Асистент' : currentTicket?.subject || 'Чат підтримки';
    const status = isAI ? 'Online' : currentTicket?.status === 'open' ? 'Відкрито' : 'Закрито';

    return (
      <div className="min-h-screen bg-[#0a0e1a] flex flex-col pb-24">
        {/* Chat Header */}
        <div className="px-6 pt-12 pb-4 border-b border-[#00f0ff]/10 bg-[#0a0e1a]">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedChat(null)} className="text-[#00f0ff]">
              ←
            </button>
            <div className="flex items-center gap-3 flex-1">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${isAI ? 'bg-gradient-to-br from-[#00f0ff] to-[#0080ff]' : 'bg-gradient-to-br from-green-400 to-green-600'}`}>
                  {isAI ? '🤖' : <User className="text-white w-5 h-5" />}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-[#0a0e1a] rounded-full" />
              </div>
              <div>
                <p className="text-white">{title}</p>
                <p className="text-gray-400 text-sm">{status}</p>
              </div>
            </div>
            
            {!isAI && (currentUser?.role === 'admin' || currentUser?.role === 'owner') && currentTicket?.status !== 'closed' && (
               <Button 
                 size="sm" 
                 variant="outline"
                 className="text-red-400 border-red-400/20 hover:bg-red-400/10"
                 onClick={handleCloseTicket}
               >
                 Закрити
               </Button>
            )}

            {isAI && (
              <button 
                onClick={() => {
                  setSelectedChat(null);
                  setCreatingTicket(true);
                }}
                className="text-xs bg-[#00f0ff]/10 text-[#00f0ff] px-3 py-1.5 rounded-lg border border-[#00f0ff]/20 whitespace-nowrap"
              >
                Оператор
              </button>
            )}
          </div>
        </div>

        {/* Active Order Info in Chat */}
        {activeOrder && (
          <div className="px-6 py-3 bg-[#141824] border-b border-[#00f0ff]/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#00f0ff]/10 rounded-lg">
                  <Package className="w-4 h-4 text-[#00f0ff]" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Замовлення #{activeOrder.trackingNumber}</p>
                  <p className="text-[#00f0ff] text-xs">{getOrderStatusLabel(activeOrder.status)}</p>
                </div>
              </div>
              <button 
                onClick={() => handleSendMessage(`Який статус замовлення #${activeOrder.trackingNumber}?`)}
                className="text-xs bg-[#00f0ff]/10 text-[#00f0ff] px-3 py-1.5 rounded-lg border border-[#00f0ff]/20"
              >
                Статус
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
          {messages.map((msg, idx) => {
            const isMe = selectedChat === 'ai' 
              ? msg.sender === 'user' 
              : (currentUser?.role === 'admin' || currentUser?.role === 'owner') 
                ? msg.sender === 'admin' 
                : msg.sender === 'user';
            
            return (
              <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`rounded-2xl px-4 py-3 max-w-[80%] ${
                  isMe
                    ? 'bg-gradient-to-r from-[#00f0ff] to-[#0080ff] rounded-tr-none' 
                    : 'bg-[#141824] rounded-tl-none'
                }`}>
                  <p className={isMe ? 'text-[#0a0e1a]' : 'text-white'}>
                    {msg.content === 'Chat started' ? 'Чат розпочато' : msg.content}
                  </p>
                  <p className={`text-xs mt-1 ${isMe ? 'text-[#0a0e1a]/70' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#141824] rounded-2xl rounded-tl-none px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75" />
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies for AI */}
        {isAI && !loading && (
          <div className="px-6 py-2 overflow-x-auto whitespace-nowrap scrollbar-hide">
            <div className="flex gap-2">
              {['Де моє замовлення?', 'Як оплатити?', 'Скасувати замовлення', 'Вартість доставки'].map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSendMessage(reply)}
                  className="px-3 py-1.5 rounded-full bg-[#141824] border border-[#00f0ff]/20 text-xs text-gray-300 hover:text-[#00f0ff] hover:border-[#00f0ff] transition-colors"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-6 pb-6 border-t border-[#00f0ff]/10 pt-4 bg-[#0a0e1a]">
          <div className="flex gap-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Введіть повідомлення..."
              className="flex-1"
            />
            <Button size="md" onClick={() => handleSendMessage()} disabled={loading}>
              Send
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const filteredTickets = tickets.filter(ticket => {
    const query = searchQuery.toLowerCase();
    const subjectMatch = ticket.subject.toLowerCase().includes(query);
    const lastMessageMatch = ticket.messages[ticket.messages.length - 1]?.content.toLowerCase().includes(query);
    const userMatch = ticket.userId?.fullName?.toLowerCase().includes(query);
    
    return subjectMatch || lastMessageMatch || userMatch;
  });

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Address Edit Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-lg border border-[#00f0ff]/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl text-white">Зміна адреси доставки</h3>
              <button onClick={() => setShowAddressModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <GoogleMapSelector 
                onSelect={setNewAddress} 
                initialAddress={activeOrder?.recipientAddress?.address}
                placeholder="Введіть нову адресу"
              />
              
              <div>
                <label className="block text-sm text-gray-400 mb-2">Деталі (під'їзд, поверх, код)</label>
                <Input 
                  value={addressDetails}
                  onChange={(e) => setAddressDetails(e.target.value)}
                  placeholder="Наприклад: 2 під'їзд, 5 поверх"
                />
              </div>
              
              <Button 
                fullWidth 
                onClick={handleUpdateAddress}
                disabled={!newAddress}
              >
                Зберегти зміни
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <h2 className="text-white mb-4">Повідомлення та Підтримка</h2>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Пошук..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#141824] text-white pl-12 pr-4 py-3 rounded-xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 mb-6">
        {activeOrder ? (
          <div className="mb-4 bg-gradient-to-r from-[#141824] to-[#1a1f2e] border border-[#00f0ff]/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#00f0ff]" />
                <span className="text-white font-medium">Замовлення #{activeOrder.trackingNumber}</span>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-[#00f0ff]/10 text-[#00f0ff]">
                {getOrderStatusLabel(activeOrder.status)}
              </span>
            </div>
            <div className="flex gap-2 mt-3">
              <button 
                onClick={() => handleQuickAction('track')}
                className="flex-1 bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 text-[#00f0ff] text-xs py-2 rounded-xl transition-colors"
              >
                Де замовлення?
              </button>
              <button 
                onClick={() => handleQuickAction('delay')}
                className="flex-1 bg-[#141824] hover:bg-[#1a1f2e] text-gray-300 text-xs py-2 rounded-xl border border-[#00f0ff]/10 transition-colors"
              >
                Повідомити про проблему
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 text-sm mb-3">Швидкі дії</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {[{ id: 'lost', icon: AlertCircle, label: 'Загублено', color: 'text-red-400' },
            { id: 'delay', icon: Clock, label: 'Затримка', color: 'text-yellow-400' },
            { id: 'address', icon: MapPin, label: 'Зміна адреси', color: 'text-[#00f0ff]' },
            { id: 'track', icon: Package, label: 'Де замовлення', color: 'text-[#00f0ff]' }
          ].map((action) => (
            <div
              key={action.id}
              onClick={() => {
                if (!activeOrder && action.id !== 'track') return;
                handleQuickAction(action.id);
              }}
              className={`bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors cursor-pointer flex flex-col items-center justify-center text-center aspect-[4/3] ${!activeOrder && action.id !== 'track' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className={`p-3 rounded-2xl bg-[#1a1f2e] mb-3`}>
                <action.icon className={`w-8 h-8 ${action.color}`} />
              </div>
              <p className="text-white text-sm font-medium">{action.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Support Options */}
      <div className="px-6 mb-6 space-y-3">
        <Card variant="gradient" padding="md" hoverable onClick={handleSelectAI}>
          <div className="flex items-center gap-4">
            <div className="bg-[#00f0ff]/20 p-3 rounded-xl">
              <Bot className="w-6 h-6 text-[#00f0ff]" />
            </div>
            <div className="flex-1">
              <p className="text-white mb-1">AI Асистент</p>
              <p className="text-gray-400 text-sm">Миттєві відповіді 24/7</p>
            </div>
          </div>
        </Card>

        {creatingTicket ? (
          <Card variant="default" padding="md">
            <div className="space-y-3">
              <p className="text-white">Новий запит</p>
              <Input 
                placeholder="Тема звернення" 
                value={newTicketSubject}
                onChange={(e) => setNewTicketSubject(e.target.value)}
              />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" fullWidth onClick={() => setCreatingTicket(false)}>Скасувати</Button>
                <Button size="sm" fullWidth onClick={() => handleCreateTicket()}>Створити</Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card variant="default" padding="md" hoverable onClick={() => setCreatingTicket(true)}>
            <div className="flex items-center gap-4">
              <div className="bg-green-500/20 p-3 rounded-xl">
                <Headphones className="w-6 h-6 text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-white mb-1">Зв'язатися з оператором</p>
                <p className="text-gray-400 text-sm">Вирішення складних питань</p>
              </div>
              <Plus className="w-5 h-5 text-gray-400" />
            </div>
          </Card>
        )}
      </div>

      {/* Recent Tickets */}
      <div className="px-6">
        <h3 className="text-white mb-4">Ваші звернення</h3>
        <div className="space-y-3">
          {filteredTickets.length > 0 ? (
            filteredTickets.map((ticket) => (
              <Card key={ticket._id} variant="default" padding="md" hoverable onClick={() => handleSelectTicket(ticket)}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-white font-medium">{ticket.subject}</h4>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    ticket.status === 'open' ? 'bg-green-500/20 text-green-400' :
                    ticket.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {ticket.status === 'open' ? 'Відкрито' : ticket.status === 'in_progress' ? 'У процесі' : 'Закрито'}
                  </span>
                </div>
                <p className="text-gray-400 text-sm line-clamp-2">
                  {ticket.messages[ticket.messages.length - 1]?.content || 'Немає повідомлень'}
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  {new Date(ticket.updatedAt).toLocaleDateString()}
                </p>
              </Card>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">Немає активних звернень</p>
          )}
        </div>
      </div>
    </div>
  );
}
