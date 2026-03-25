import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

interface PhoneEntryPageProps {
  onBack: () => void;
  onNext: (phone: string) => void;
  onRecoverProfile: () => void;
}

// Phone Entry Page Component
const PhoneEntryPage: React.FC<PhoneEntryPageProps> = ({ onBack, onNext, onRecoverProfile }) => {
  const [phone, setPhone] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 2)} ${numbers.slice(2)}`;
    return `${numbers.slice(0, 2)} ${numbers.slice(2, 6)} ${numbers.slice(6, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    if (formatted.length <= 13) { // 11 digits + 2 spaces
      setPhone(formatted);
    }
  };

  const isNextEnabled = phone.replace(/\D/g, '').length >= 1 && acceptedTerms;

  return (
    <div 
      className="absolute inset-0 z-[60] bg-white flex flex-col px-6"
      style={{ 
        paddingTop: 'calc(env(safe-area-inset-top) + 1rem)',
        paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))'
      }}
    >
      {/* Header */}
      <button 
        onClick={onBack}
        className="mb-8 p-2 -ml-2 active:bg-gray-100 rounded-full transition-colors"
      >
        <ChevronLeft size={28} className="text-black" />
      </button>

      {/* Title */}
      <h1 className="text-2xl font-bold text-black mb-10">
        Insira o número de telefone
      </h1>

      {/* Country Selector */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center gap-2 px-4 py-1.5 border border-gray-200 rounded-full shadow-sm">
          <img 
            src="https://flagcdn.com/w40/br.png" 
            alt="Brasil" 
            className="w-6 h-4 object-cover rounded-sm"
          />
          <span className="text-lg font-medium text-black">+55</span>
        </div>
      </div>

      {/* Phone Input */}
      <div className="relative mb-auto">
        <input
          type="tel"
          value={phone}
          onChange={handlePhoneChange}
          placeholder="123 4567 8901"
          className="w-full text-center text-3xl font-medium text-black placeholder-gray-300 border-b border-gray-200 pb-4 focus:outline-none focus:border-black transition-colors"
        />
      </div>

      {/* Terms and Next Button */}
      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-3">
          <button 
            onClick={() => setAcceptedTerms(!acceptedTerms)}
            className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
              acceptedTerms ? 'bg-[#FFD700] border-[#FFD700]' : 'border-gray-300'
            }`}
          >
            {acceptedTerms && <div className="w-2 h-2 bg-black rounded-full" />}
          </button>
          <p className="text-sm text-gray-500 leading-tight">
            Li e aceito os <span className="text-black font-semibold underline">Termos de Uso</span> e a <span className="text-black font-semibold underline">Política de Privacidade</span>
          </p>
        </div>

        <button 
          disabled={!isNextEnabled}
          onClick={() => onNext(phone.replace(/\D/g, ''))}
          className={`w-full py-4 rounded-xl text-lg font-bold transition-all ${
            isNextEnabled 
              ? 'bg-[#FFD700] text-black active:scale-95 shadow-md' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          Próximo
        </button>

        <button 
          onClick={onRecoverProfile}
          className="text-gray-500 font-medium text-sm flex items-center justify-center gap-1 active:opacity-70"
        >
          Recuperar perfil original <span className="text-lg">›</span>
        </button>
      </div>
    </div>
  );
};

export default PhoneEntryPage;

