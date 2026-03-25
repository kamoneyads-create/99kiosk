import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronDown, MapPin, ChevronRight } from 'lucide-react';

interface ReferralPageProps {
  onBack: () => void;
  city?: string;
}

const ReferralPage: React.FC<ReferralPageProps> = ({ onBack, city = "Rio de Janeiro" }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 30,
    hours: 4,
    minutes: 39,
    seconds: 49
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              hours = 23;
              if (days > 0) {
                days--;
              }
            }
          }
        }
        
        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  // Extract city and state from "City | State | Brazil" format
  const cityParts = (city || "Rio de Janeiro").split('|').map(p => p.trim());
  const cityName = cityParts.length >= 2 && cityParts[1] 
    ? `${cityParts[0]}, ${cityParts[1]}` 
    : cityParts[0];

  return (
    <div 
      className="absolute inset-0 bg-[#FFF9E6] z-[1001] flex flex-col overflow-hidden font-sans"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#FFF9E6] border-b border-yellow-100" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 2rem)' }}>
        <div className="flex items-center space-x-3">
          <button onClick={onBack} className="p-1 active:scale-90 transition-transform">
            <ChevronLeft className="w-5 h-5 text-gray-900" strokeWidth={2.5} />
          </button>
          <h1 className="text-lg font-extrabold text-gray-900">Convidar</h1>
        </div>
        <button className="flex items-center space-x-1 text-xs font-bold text-gray-800">
          <span>Mais recompensas</span>
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#FFF9E6] pb-24">
        {/* Illustration Area */}
        <div className="relative h-56 flex flex-col items-center justify-center pt-2">
          {/* Background circles/dots (simplified) */}
          <div className="absolute top-8 left-10 w-2 h-2 bg-yellow-400 rounded-sm rotate-45 opacity-40" />
          <div className="absolute top-16 right-10 w-3 h-3 bg-yellow-500 rounded-sm rotate-12 opacity-30" />
          
          {/* Main Illustration Placeholder */}
          <div className="relative z-10 w-full flex justify-center scale-90">
            <div className="relative">
              {/* Central Character (Simplified SVG/CSS) */}
              <div className="w-40 h-40 relative">
                {/* Avatars around */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 border-2 border-white overflow-hidden shadow-sm">
                   <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" className="w-full h-full object-cover" alt="" />
                </div>
                <div className="absolute top-8 -left-5 w-8 h-8 rounded-full bg-orange-400 border-2 border-white overflow-hidden shadow-sm">
                   <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" className="w-full h-full object-cover" alt="" />
                </div>
                <div className="absolute top-8 -right-5 w-8 h-8 rounded-full bg-teal-500 border-2 border-white overflow-hidden shadow-sm">
                   <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop" className="w-full h-full object-cover" alt="" />
                </div>
                
                {/* Coins */}
                <div className="absolute top-0 right-3 w-5 h-5 bg-orange-400 rounded-full flex items-center justify-center text-[8px] text-white font-bold border border-white shadow-sm">$</div>
                <div className="absolute bottom-10 -left-3 w-5 h-5 bg-orange-400 rounded-full flex items-center justify-center text-[8px] text-white font-bold border border-white shadow-sm">$</div>
                <div className="absolute top-20 -right-8 w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold border border-white shadow-sm">$</div>

                {/* Main Character */}
                <div className="mt-6 w-28 h-28 mx-auto bg-[#FFB347] rounded-full overflow-hidden relative border-4 border-white shadow-lg">
                   <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop" className="w-full h-full object-cover" alt="" />
                </div>
              </div>
            </div>
          </div>

          {/* Location Picker */}
          <div className="absolute bottom-3 right-4 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm flex items-center space-x-1 border border-gray-100 active:scale-95 transition-transform cursor-pointer">
            <MapPin className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-xs font-bold text-gray-800">{cityName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-t-[32px] px-6 pt-8 pb-10 -mt-5 min-h-full shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <div className="text-center mb-6">
            <h2 className="text-[22px] font-extrabold text-gray-900 leading-tight mb-4">
              Convide um novo motorista<br />e ganhe até
            </h2>
            
            <div className="relative inline-block">
              <div className="flex items-baseline justify-center">
                <span className="text-lg font-extrabold text-gray-900 mr-1">R$</span>
                <span className="text-5xl font-[900] text-gray-900 tracking-tighter">1.500</span>
              </div>
              {/* Yellow highlight underline */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[90%] h-2.5 bg-[#FFD700] -z-10 opacity-80 rounded-full" />
            </div>
          </div>

          {/* Options List */}
          <div className="space-y-3 mb-8">
            <div className="bg-[#FFF9F2] rounded-xl p-4 flex items-center justify-between group active:scale-[0.98] transition-transform cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-orange-100">
                  <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-orange-500 text-lg">🎁</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-gray-800 leading-tight">
                    Para cada novo motorista com veículo, você ganhará R$1.500
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>

            <div className="bg-[#FFF9F2] rounded-xl p-4 flex items-center justify-between group active:scale-[0.98] transition-transform cursor-pointer">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-orange-100">
                  <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-orange-500 text-lg">🎁</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-gray-800 leading-tight">
                    Para cada novo motorista sem veículo, você ganhará R$1.500
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center space-x-2">
              <div className="bg-yellow-100 px-2 py-0.5 rounded text-[10px] font-bold text-gray-800">
                {timeLeft.days} dia(s)
              </div>
              <div className="flex items-center space-x-1">
                <div className="bg-yellow-100 w-6 h-6 flex items-center justify-center rounded text-xs font-black text-gray-900">
                  {formatNumber(timeLeft.hours)}
                </div>
                <span className="font-bold text-gray-900 text-xs">:</span>
                <div className="bg-yellow-100 w-6 h-6 flex items-center justify-center rounded text-xs font-black text-gray-900">
                  {formatNumber(timeLeft.minutes)}
                </div>
                <span className="font-bold text-gray-900 text-xs">:</span>
                <div className="bg-yellow-100 w-6 h-6 flex items-center justify-center rounded text-xs font-black text-gray-900">
                  {formatNumber(timeLeft.seconds)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Footer with Button */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-50 z-20">
        <button 
          onClick={() => setIsShareModalOpen(true)}
          className="w-full bg-[#FFD700] hover:bg-[#FFC800] text-gray-900 font-black py-3.5 rounded-xl text-base shadow-lg active:scale-95 transition-all"
        >
          Convidar agora
        </button>
      </div>

      {/* Share Modal (Bottom Sheet) */}
      {isShareModalOpen && (
        <div className="absolute inset-0 z-[1100] flex items-end justify-center">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsShareModalOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          
          {/* Modal Content */}
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative w-full bg-white rounded-t-[24px] overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h3 className="text-[22px] font-bold text-gray-800">Compartilhar</h3>
              <button 
                onClick={() => setIsShareModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Share Options */}
            <div className="px-6 py-10 flex justify-between items-start">
              {/* Email */}
              <div className="flex flex-col items-center space-y-3 flex-1">
                <div className="w-16 h-16 bg-[#0095FF] rounded-[18px] flex items-center justify-center shadow-sm active:scale-90 transition-transform cursor-pointer">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-700">Email</span>
              </div>

              {/* SMS */}
              <div className="flex flex-col items-center space-y-3 flex-1">
                <div className="w-16 h-16 bg-[#52D447] rounded-[18px] flex items-center justify-center shadow-sm active:scale-90 transition-transform cursor-pointer">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"></path>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-700">SMS</span>
              </div>

              {/* WhatsApp */}
              <div className="flex flex-col items-center space-y-3 flex-1">
                <div className="w-16 h-16 bg-[#25D366] rounded-[18px] flex items-center justify-center shadow-sm active:scale-90 transition-transform cursor-pointer">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.412.001 12.048a11.827 11.827 0 001.578 5.919L0 24l6.128-1.608a11.845 11.845 0 005.917 1.586h.006c6.637 0 12.048-5.413 12.052-12.049a11.829 11.829 0 00-3.53-8.509z"></path>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-700">WhatsApp</span>
              </div>

              {/* Atualize */}
              <div className="flex flex-col items-center space-y-3 flex-1">
                <div className="w-16 h-16 bg-white border border-gray-100 rounded-full flex items-center justify-center shadow-sm active:scale-90 transition-transform cursor-pointer">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 4v6h-6"></path>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-700">Atualize</span>
              </div>
            </div>
            
            {/* Safe area spacer for mobile */}
            <div className="h-8 bg-white" />
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ReferralPage;

