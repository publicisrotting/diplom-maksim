import { ArrowLeft, MessageCircle, Phone, Mail, FileText, HelpCircle, ChevronRight, AlertCircle, Clock, MapPin, Package, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface HelpSupportScreenProps {
  onBack: () => void;
  onNavigate: (screen: string) => void;
}

export function HelpSupportScreen({ onBack, onNavigate }: HelpSupportScreenProps) {
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const contactMethods = [
    {
      icon: MessageCircle,
      title: 'Онлайн-чат',
      description: 'Спілкуйтеся з нашою командою підтримки',
      available: 'Доступно зараз',
      color: 'text-[#00f0ff] bg-[#00f0ff]/20',
      onClick: () => onNavigate('messages'),
    },
    {
      icon: Phone,
      title: 'Телефонна підтримка',
      description: '+380984328743',
      available: 'Доступно 24/7',
      color: 'text-green-400 bg-green-400/20',
      onClick: () => window.location.href = 'tel:+380984328743',
    },
    {
      icon: Mail,
      title: 'Підтримка по Email',
      description: 'dronepost@gmail.com',
      available: 'Відповідь протягом 24 годин',
      color: 'text-purple-400 bg-purple-400/20',
      onClick: () => window.location.href = 'mailto:dronepost@gmail.com',
    },
  ];

  const faqCategories = [
    {
      id: 'lost',
      icon: AlertCircle,
      title: 'Загублено',
      color: 'text-red-400',
    },
    {
      id: 'delay',
      icon: Clock,
      title: 'Затримка',
      color: 'text-yellow-400',
    },
    {
      id: 'address',
      icon: MapPin,
      title: 'Зміна адреси',
      color: 'text-purple-400',
    },
    {
      id: 'tracking',
      icon: Package,
      title: 'Де замовлення',
      color: 'text-[#00f0ff]',
    },
  ];

  const allQuestions = [
    {
      id: 1,
      category: 'delay',
      question: 'Скільки часу займає доставка?',
      answer: 'Стандартна доставка дроном займає від 15 до 60 хвилин в межах міста. Час залежить від відстані та погодних умов.',
    },
    {
      id: 2,
      category: 'lost',
      question: 'Яка максимальна вага посилки?',
      answer: 'Наші дрони можуть перевозити посилки вагою до 5 кг. Для важчих вантажів ми використовуємо спеціальні вантажні дрони (до 15 кг).',
    },
    {
      id: 3,
      category: 'tracking',
      question: 'Як відстежити моє замовлення?',
      answer: 'Ви можете відстежувати переміщення дрона в реальному часі на карті в розділі "Мої замовлення".',
    },
    {
      id: 4,
      category: 'address',
      question: 'Що робити, якщо мене немає вдома?',
      answer: 'Дрон зачекає на місці посадки до 10 хвилин. Ви також можете змінити час або місце доставки через додаток до моменту вильоту дрона.',
    },
    {
      id: 5,
      category: 'payment',
      question: 'Як працює повернення коштів?',
      answer: 'Якщо замовлення скасовано або не доставлено з нашої вини, кошти автоматично повернуться на вашу картку протягом 24 годин.',
    },
    {
      id: 6,
      category: 'lost',
      question: 'Що робити, якщо посилка загубилась?',
      answer: 'У вкрай рідкісних випадках втрати, ми повністю відшкодуємо вартість товару та доставки. Зверніться до служби підтримки.',
    },
    {
      id: 7,
      category: 'address',
      question: 'Чи можна змінити адресу доставки?',
      answer: 'Ви можете змінити адресу доставки, поки замовлення знаходиться в статусі "Обробка". Після вильоту дрона зміна адреси неможлива.',
    },
  ];

  const filteredQuestions = selectedCategory 
    ? allQuestions.filter(q => q.category === selectedCategory)
    : allQuestions;

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Допомога та Підтримка</h3>
      </div>

      {/* Hero Section */}
      <div className="px-6 py-8">
        <div className="bg-gradient-to-br from-[#141824] to-[#1a1f2e] rounded-3xl p-6 border border-[#00f0ff]/30 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#00f0ff]/20 rounded-full mb-4">
            <HelpCircle className="w-8 h-8 text-[#00f0ff]" />
          </div>
          <h2 className="text-white mb-2">Як ми можемо вам допомогти?</h2>
          <p className="text-gray-400">Ми тут, щоб допомогти вам 24/7</p>
        </div>
      </div>

      {/* Contact Methods */}
      <div className="px-6 mb-8">
        <h3 className="text-white mb-4">Зв'яжіться з нами</h3>
        <div className="space-y-3">
          {contactMethods.map((method, index) => {
            const MethodIcon = method.icon;
            return (
              <div
                key={index}
                className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10 hover:border-[#00f0ff]/30 transition-colors cursor-pointer"
                onClick={() => method.onClick && method.onClick()}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${method.color} flex-shrink-0`}>
                    <MethodIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white mb-1">{method.title}</p>
                    <p className="text-gray-400 text-sm mb-2">{method.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[#00f0ff] text-xs">{method.available}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Categories */}
      <div className="px-6 mb-8">
        <h3 className="text-white mb-4">Теми допомоги</h3>
        <div className="grid grid-cols-2 gap-3">
          {faqCategories.map((category) => {
            const CategoryIcon = category.icon;
            const isSelected = selectedCategory === category.id;
            
            return (
              <div
                key={category.id}
                onClick={() => setSelectedCategory(isSelected ? null : category.id)}
                className={`rounded-2xl p-5 border transition-all cursor-pointer flex flex-col items-center text-center ${
                  isSelected 
                    ? 'bg-[#00f0ff]/10 border-[#00f0ff] shadow-lg shadow-[#00f0ff]/20' 
                    : 'bg-[#141824] border-[#00f0ff]/10 hover:border-[#00f0ff]/30'
                }`}
              >
                <CategoryIcon className={`w-8 h-8 ${category.color} mb-3`} />
                <p className="text-white text-sm font-medium">{category.title}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Popular Questions */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-white">
                {selectedCategory ? 'Питання по темі' : 'Популярні запитання'}
            </h3>
            {selectedCategory && (
                <button 
                    onClick={() => setSelectedCategory(null)}
                    className="text-sm text-[#00f0ff]"
                >
                    Показати всі
                </button>
            )}
        </div>
        
        <div className="space-y-3">
          {filteredQuestions.map((item) => {
            const isExpanded = expandedQuestion === item.id;
            return (
              <div 
                key={item.id} 
                className="bg-[#141824] rounded-2xl border border-[#00f0ff]/10 overflow-hidden transition-all"
              >
                <div 
                    onClick={() => setExpandedQuestion(isExpanded ? null : item.id)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#1a1f2e] transition-colors"
                >
                  <p className="text-white text-sm flex-1 pr-4">{item.question}</p>
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-[#00f0ff]" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                
                {isExpanded && (
                    <div className="px-5 pb-5 pt-0 text-gray-400 text-sm leading-relaxed border-t border-[#00f0ff]/10 mt-2 pt-4">
                        {item.answer}
                    </div>
                )}
              </div>
            );
          })}
          
          {filteredQuestions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                  Немає питань у цій категорії
              </div>
          )}
        </div>
      </div>

      {/* Additional Resources */}
      <div className="px-6">
        <div className="bg-[#141824] rounded-2xl p-6 border border-[#00f0ff]/10">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-[#00f0ff] flex-shrink-0 mt-1" />
            <div>
              <p className="text-white mb-2">Документація та інструкції</p>
              <p className="text-gray-400 text-sm mb-3">
                Перегляньте наші детальні інструкції та документацію
              </p>
              <button 
                onClick={() => onNavigate('documentation')}
                className="text-[#00f0ff] text-sm hover:underline"
              >
                Всі інструкції →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
