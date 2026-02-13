import { ArrowLeft, FileText, Shield, Info, Book, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface DocumentationScreenProps {
  onBack: () => void;
}

export function DocumentationScreen({ onBack }: DocumentationScreenProps) {
  const [activeTab, setActiveTab] = useState<'guide' | 'terms' | 'privacy'>('guide');

  const tabs = [
    { id: 'guide', label: 'Інструкції', icon: Book },
    { id: 'terms', label: 'Умови', icon: FileText },
    { id: 'privacy', label: 'Приватність', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e1a] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0a0e1a]/95 backdrop-blur-sm z-10 px-6 py-4 flex items-center gap-4 border-b border-[#00f0ff]/10">
        <button onClick={onBack} className="text-[#00f0ff]">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h3 className="text-white">Документація</h3>
      </div>

      {/* Tabs */}
      <div className="px-6 py-4">
        <div className="flex bg-[#141824] rounded-xl p-1 border border-[#00f0ff]/10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#00f0ff]/10 text-[#00f0ff]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 space-y-6">
        {activeTab === 'guide' && (
          <div className="space-y-6">
            <Section title="Як створити замовлення">
              <Step number={1} text="Натисніть кнопку 'Створити замовлення' на головному екрані." />
              <Step number={2} text="Вкажіть адресу відправлення та отримання." />
              <Step number={3} text="Виберіть категорію та вагу посилки." />
              <Step number={4} text="Підтвердіть замовлення та оплатіть доставку." />
            </Section>

            <Section title="Правила безпеки">
              <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/20">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-300 text-sm">
                    Не наближайтесь до дрона під час посадки та зльоту. Тримайте дистанцію мінімум 2 метри.
                  </p>
                </div>
              </div>
              <Step number={1} text="Забезпечте вільний простір 2x2 метри для посадки дрона." />
              <Step number={2} text="Тримайте домашніх тварин подалі від місця посадки." />
              <Step number={3} text="Не намагайтеся торкнутися дрона, поки гвинти повністю не зупиняться." />
            </Section>

            <Section title="Відстеження">
              <p className="text-gray-400 text-sm leading-relaxed">
                Ви можете спостерігати за рухом дрона в реальному часі на карті. Також ми надсилатимемо сповіщення про зміну статусу доставки.
              </p>
            </Section>
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="space-y-4 text-gray-400 text-sm leading-relaxed">
            <h4 className="text-white font-medium">1. Загальні положення</h4>
            <p>
              Ці умови регулюють використання сервісу доставки дронами SkyDrop. Використовуючи додаток, ви погоджуєтесь з цими умовами.
            </p>
            
            <h4 className="text-white font-medium mt-6">2. Відповідальність</h4>
            <p>
              Ми несемо повну матеріальну відповідальність за цілісність вантажу під час транспортування. Користувач несе відповідальність за правильність вказаної адреси та забезпечення безпечного місця посадки.
            </p>

            <h4 className="text-white font-medium mt-6">3. Обмеження</h4>
            <p>
              Заборонено пересилати: зброю, наркотичні речовини, вибухонебезпечні предмети, тварин. Максимальна вага посилки - 15 кг.
            </p>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="space-y-4 text-gray-400 text-sm leading-relaxed">
            <h4 className="text-white font-medium">Збір даних</h4>
            <p>
              Ми збираємо лише необхідні дані для надання послуг: ім'я, телефон, адреси доставки та дані геолокації під час використання додатку.
            </p>

            <h4 className="text-white font-medium mt-6">Безпека даних</h4>
            <p>
              Ваші персональні дані захищені сучасними протоколами шифрування. Ми не передаємо ваші дані третім особам, окрім випадків, передбачених законодавством.
            </p>

            <h4 className="text-white font-medium mt-6">Видалення даних</h4>
            <p>
              Ви маєте право в будь-який момент вимагати видалення свого акаунту та всіх пов'язаних даних через налаштування безпеки.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#141824] rounded-2xl p-5 border border-[#00f0ff]/10">
      <h4 className="text-white font-medium mb-4">{title}</h4>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-full bg-[#00f0ff]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
        <span className="text-[#00f0ff] text-xs font-bold">{number}</span>
      </div>
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  );
}
