import { ArrowLeft, User, Shield, Check, X, Search, MessageSquare, CheckCircle, Clock, MapPin, Trash2, Plus, Edit2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface AdminPanelScreenProps {
  onBack: () => void;
}

export function AdminPanelScreen({ onBack }: AdminPanelScreenProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'tickets'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Edit Address State
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: '',
    address: '',
    details: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) return;

      const [usersRes, meRes, ticketsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/users`, { headers: { token: `Bearer ${token}` } }),
        fetch(`${import.meta.env.VITE_API_URL}/users/me`, { headers: { token: `Bearer ${token}` } }),
        fetch(`${import.meta.env.VITE_API_URL}/support/tickets`, { headers: { token: `Bearer ${token}` } })
      ]);

      if (usersRes.ok && meRes.ok) {
        const usersData = await usersRes.json();
        const meData = await meRes.json();
        setUsers(usersData);
        setCurrentUser(meData);
      }
      
      if (ticketsRes.ok) {
        const ticketsData = await ticketsRes.json();
        setTickets(ticketsData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: 'user' | 'admin') => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseTicket = async (ticketId: string) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'closed' }),
      });

      if (response.ok) {
        setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, status: 'closed' } : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openAddressModal = (user: any) => {
    setEditingUser(user);
    setShowAddressModal(true);
    setAddressForm({ label: '', address: '', details: '' });
  };

  const handleAddAddress = async () => {
    if (!editingUser || !addressForm.address) return;

    const newAddress = {
      label: addressForm.label || 'Нова адреса',
      address: addressForm.address,
      details: addressForm.details,
      lat: 0,
      lng: 0,
      isDefault: editingUser.addresses?.length === 0
    };

    const updatedAddresses = [...(editingUser.addresses || []), newAddress];
    await updateUserAddresses(updatedAddresses);
    setAddressForm({ label: '', address: '', details: '' });
  };

  const handleDeleteAddress = async (index: number) => {
    if (!editingUser) return;
    const updatedAddresses = editingUser.addresses.filter((_: any, i: number) => i !== index);
    await updateUserAddresses(updatedAddresses);
  };

  const updateUserAddresses = async (addresses: any[]) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${editingUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: `Bearer ${token}`,
        },
        body: JSON.stringify({ addresses }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setEditingUser(updatedUser);
        setUsers(prev => prev.map(u => u._id === updatedUser._id ? updatedUser : u));
      }
    } catch (err) {
      console.error(err);
      alert('Не вдалося оновити адреси');
    }
  };

  const filteredUsers = users.filter(u => 
    u.fullName?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredTickets = tickets.filter(t => 
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    t.userId?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Адмін панель</h3>
      </div>

      <div className="px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-[#00f0ff]/10">
          <button
            onClick={() => { setActiveTab('users'); setSearch(''); }}
            className={`pb-2 px-1 flex items-center gap-2 transition-colors ${
              activeTab === 'users' ? 'text-[#00f0ff] border-b-2 border-[#00f0ff]' : 'text-gray-400 hover:text-white'
            }`}
          >
            <User className="w-5 h-5" />
            <span>Користувачі</span>
          </button>
          <button
            onClick={() => { setActiveTab('tickets'); setSearch(''); }}
            className={`pb-2 px-1 flex items-center gap-2 transition-colors ${
              activeTab === 'tickets' ? 'text-[#00f0ff] border-b-2 border-[#00f0ff]' : 'text-gray-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Звернення користувачів</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={activeTab === 'users' ? "Пошук користувачів..." : "Пошук звернень..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#141824] text-white pl-12 pr-4 py-3 rounded-xl border border-[#00f0ff]/20 focus:border-[#00f0ff] focus:outline-none"
          />
        </div>

        {/* Content */}
        {activeTab === 'users' ? (
          /* Users List */
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div key={user._id} className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00f0ff] to-[#0080ff] flex items-center justify-center overflow-hidden">
                     {user.profilePicture ? (
                       <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                     ) : (
                       <User className="w-5 h-5 text-white" />
                     )}
                  </div>
                  <div>
                    <p className="text-white font-medium">{user.fullName || 'Без імені'}</p>
                    <p className="text-gray-400 text-sm">{user.email}</p>
                    <span className={`text-xs px-2 py-0.5 rounded border mt-1 inline-block ${
                      user.role === 'admin' 
                        ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                        : user.role === 'owner' 
                          ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' 
                          : 'bg-[#00f0ff]/10 border-[#00f0ff]/20 text-[#00f0ff]'
                    }`}>
                      {user.role === 'admin' ? 'Адміністратор' : user.role === 'owner' ? 'Власник' : 'Користувач'}
                    </span>
                  </div>
                </div>

                {currentUser?.role === 'owner' && user.role !== 'owner' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[#00f0ff] border-[#00f0ff]/20 hover:bg-[#00f0ff]/10"
                      onClick={() => openAddressModal(user)}
                    >
                      <MapPin className="w-4 h-4" />
                    </Button>
                    
                    {user.role === 'admin' ? (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-400 border-red-400/20 hover:bg-red-400/10"
                        onClick={() => handleUpdateRole(user._id, 'user')}
                      >
                        Зняти
                      </Button>
                    ) : (
                      <Button 
                        size="sm"
                        onClick={() => handleUpdateRole(user._id, 'admin')}
                      >
                        Призначити
                      </Button>
                    )}
                  </div>
                )}
                {/* Allow Admins to edit regular users addresses too */}
                {currentUser?.role === 'admin' && user.role === 'user' && (
                   <Button
                      size="sm"
                      variant="outline"
                      className="text-[#00f0ff] border-[#00f0ff]/20 hover:bg-[#00f0ff]/10"
                      onClick={() => openAddressModal(user)}
                    >
                      <MapPin className="w-4 h-4" />
                    </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Tickets List */
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <div key={ticket._id} className="bg-[#141824] p-4 rounded-xl border border-[#00f0ff]/10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-white font-medium text-lg mb-1">{ticket.subject}</h4>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span>{ticket.userId?.fullName || 'Невідомий користувач'}</span>
                      <span>•</span>
                      <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs border ${
                    ticket.status === 'open' 
                      ? 'bg-green-500/10 border-green-500/20 text-green-400'
                      : ticket.status === 'closed'
                        ? 'bg-gray-500/10 border-gray-500/20 text-gray-400'
                        : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                  }`}>
                    {ticket.status === 'open' ? 'Відкрито' : ticket.status === 'closed' ? 'Закрито' : 'В обробці'}
                  </div>
                </div>
                
                <div className="bg-[#0a0e1a] p-3 rounded-lg mb-4 text-gray-300 text-sm">
                   {(() => {
                     if (!ticket.messages || ticket.messages.length === 0) return 'Немає повідомлень';
                     const content = ticket.messages[ticket.messages.length - 1].content;
                     return content === 'Chat started' ? 'Чат розпочато' : content;
                   })()}
                </div>

                <div className="flex justify-end">
                  {ticket.status !== 'closed' && (
                    <Button 
                      size="sm"
                      variant="outline"
                      className="text-red-400 border-red-400/20 hover:bg-red-400/10 flex items-center gap-2"
                      onClick={() => handleCloseTicket(ticket._id)}
                    >
                      <X className="w-4 h-4" />
                      Закрити звернення
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {filteredTickets.length === 0 && (
              <div className="text-center text-gray-400 py-8">
                Звернень не знайдено
              </div>
            )}
          </div>
        )}
      </div>

      {/* Address Edit Modal */}
      {showAddressModal && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#141824] rounded-2xl p-6 w-full max-w-lg border border-[#00f0ff]/20 my-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl text-white">Адреси користувача</h3>
              <button onClick={() => setShowAddressModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-400 text-sm mb-4">
                Редагування адрес для: <span className="text-white font-medium">{editingUser.fullName}</span>
              </p>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-2 mb-6">
                {(!editingUser.addresses || editingUser.addresses.length === 0) ? (
                  <p className="text-gray-500 text-center py-4">Адрес немає</p>
                ) : (
                  editingUser.addresses.map((addr: any, idx: number) => (
                    <div key={idx} className="bg-[#0a0e1a] p-3 rounded-xl border border-[#00f0ff]/10 flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#00f0ff]" />
                          <span className="text-white font-medium">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] bg-[#00f0ff]/10 text-[#00f0ff] px-1.5 py-0.5 rounded">
                              Основна
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mt-1">{addr.address}</p>
                        {addr.details && <p className="text-gray-500 text-xs">{addr.details}</p>}
                      </div>
                      <button 
                        onClick={() => handleDeleteAddress(idx)}
                        className="text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-[#00f0ff]/10 pt-4">
                <h4 className="text-white text-sm font-medium mb-3">Додати нову адресу</h4>
                <div className="space-y-3">
                  <Input
                    placeholder="Назва (напр. Дім)"
                    value={addressForm.label}
                    onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                  />
                  <Input
                    placeholder="Адреса (вулиця, номер)"
                    value={addressForm.address}
                    onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                  />
                  <Input
                    placeholder="Деталі (під'їзд, поверх)"
                    value={addressForm.details}
                    onChange={(e) => setAddressForm({ ...addressForm, details: e.target.value })}
                  />
                  <Button fullWidth onClick={handleAddAddress} disabled={!addressForm.address}>
                    <Plus className="w-4 h-4 mr-2" />
                    Додати адресу
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
