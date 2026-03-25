
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, MapPin, Target, Gauge, BarChart3, User } from 'lucide-react';

interface PreferencesPageProps {
  onBack: () => void;
  onOpenStatusTest: () => void;
  onDisconnect: () => void;
  currentRideType: string;
  onRideTypeChange: (type: string) => void;
  isOnline: boolean;
}

const PreferencesPage: React.FC<PreferencesPageProps> = ({ onBack, onOpenStatusTest, onDisconnect, currentRideType, onRideTypeChange, isOnline }) => {
  const [view, setView] = useState<'menu' | 'config'>('menu');

  const categories = [
    { id: 'POP', label: '99Pop', description: 'Corridas particulares rápidas' },
    { id: 'MOTO', label: '99Moto', description: 'Corridas de moto econômicas' },
    { id: 'PLUS', label: '99Plus', description: 'Carros mais confortáveis' },
    { id: 'ENTREGA', label: '99Entrega', description: 'Entregas de encomendas' },
  ];

  const MenuItem = ({ icon: Icon, label, onClick }: { icon: any, label: string, onClick?: () => void }) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-[18px] active:bg-gray-50 transition-colors group"
    >
      <div className="flex items-center space-x-4">
        <div className="text-[#212121]">
          <Icon className="w-[22px] h-[22px]" strokeWidth={2.5} />
        </div>
        <span className="text-[17px] font-semibold text-[#212121]">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-[#BDBDBD]" strokeWidth={3} />
    </button>
  );

  return (
    <div 
      className="absolute inset-0 bg-[#F7F7F7] z-[2000] flex flex-col font-sans"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <AnimatePresence>
        {view === 'menu' ? (
          <motion.div 
            key="menu"
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 1, x: 0 }}
            transition={{ duration: 0 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="bg-[#212121] px-4 py-4 flex items-center relative" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 2.5rem)' }}>
              <button 
                onClick={onBack}
                className="p-1 active:scale-90 transition-transform z-10"
              >
                <ChevronLeft className="w-6 h-6 text-white" strokeWidth={2.5} />
              </button>
              <h1 className="absolute inset-0 flex items-center justify-center text-white text-[17px] font-bold">
                Preferências de solicitações
              </h1>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 py-8">
              <div className="space-y-10">
                {/* Section 1 */}
                <div>
                  <h2 className="text-[20px] font-bold text-[#212121] mb-5 px-1">Preferências de solicitações</h2>
                  <div className="bg-white rounded-[16px] overflow-hidden shadow-sm border border-gray-100">
                    <MenuItem 
                      icon={User} 
                      label="Definir meu destino" 
                    />
                    <div className="mx-5 border-b border-gray-100" />
                    <MenuItem 
                      icon={Target} 
                      label="Configurar solicitações" 
                      onClick={() => setView('config')}
                    />
                  </div>
                </div>

                {/* Section 2 */}
                <div>
                  <h2 className="text-[20px] font-bold text-[#212121] mb-5 px-1">Assistente de ganhos</h2>
                  <div className="bg-white rounded-[16px] overflow-hidden shadow-sm border border-gray-100">
                    <MenuItem 
                      icon={Gauge} 
                      label="Teste de status" 
                      onClick={onOpenStatusTest}
                    />
                    <div className="mx-5 border-b border-gray-100" />
                    <MenuItem 
                      icon={BarChart3} 
                      label="Eventos futuros" 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Button */}
            {isOnline && (
              <div className="p-6 pb-12 flex justify-center">
                <button 
                  onClick={onDisconnect}
                  className="w-[82%] bg-white py-[18px] rounded-[18px] text-[22px] font-bold text-[#212121] active:scale-[0.98] transition-all shadow-[0_4px_25px_rgba(0,0,0,0.1)] border border-gray-50"
                >
                  Desconectar
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="config"
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 1, x: 0 }}
            transition={{ duration: 0 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="bg-[#F7F7F7] px-4 py-4 flex items-center relative" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 2.5rem)' }}>
              <button 
                onClick={() => setView('menu')}
                className="p-1 active:scale-90 transition-transform z-10"
              >
                <ChevronLeft className="w-6 h-6 text-gray-900" strokeWidth={2.5} />
              </button>
              <h1 className="absolute inset-0 flex items-center justify-center text-gray-900 text-[17px] font-bold">
                Configurar solicitações
              </h1>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Categorias</h2>
                <div className="bg-white rounded-[16px] overflow-hidden shadow-sm border border-gray-100">
                  {categories.map((cat, index) => (
                    <div 
                      key={cat.id}
                      onClick={() => onRideTypeChange(cat.id)}
                      className={`p-5 flex items-center justify-between ${index !== categories.length - 1 ? 'border-b border-gray-100' : ''} active:bg-gray-50 transition-colors cursor-pointer`}
                    >
                      <div className="flex-1">
                        <div className="text-[17px] font-bold text-[#212121]">{cat.label}</div>
                        <div className="text-sm text-gray-500">{cat.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${currentRideType === cat.id ? 'bg-[#FFD100]' : 'border-2 border-gray-200'}`}>
                        {currentRideType === cat.id && <Check className="w-4 h-4 text-[#1D2126]" strokeWidth={4} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PreferencesPage;

