import React, { useState } from 'react';
import { ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react';

interface PasswordEntryPageProps {
  onBack: () => void;
  onNext: () => void;
  onForgotPassword: () => void;
}

const PasswordEntryPage: React.FC<PasswordEntryPageProps> = ({ onBack, onNext, onForgotPassword }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  const isNextEnabled = password.length >= 6 && password.length <= 16 && !isLoading && !isForgotLoading;

  const handleNext = () => {
    if (!isNextEnabled) return;
    setIsLoading(true);
    setTimeout(() => {
      onNext();
    }, 5000);
  };

  const handleForgotPassword = () => {
    if (isLoading || isForgotLoading) return;
    setIsForgotLoading(true);
    setTimeout(() => {
      setIsForgotLoading(false);
      onForgotPassword();
    }, 3000);
  };

  const dotVariants = {
    initial: { y: 0 },
    animate: { y: -5 },
  };

  const dotTransition = (delay: number) => ({
    duration: 0.4,
    repeat: Infinity,
    repeatType: "reverse" as const,
    delay: delay,
    ease: "easeInOut" as const,
  });

  return (
    <div 
      className="absolute inset-0 z-[70] bg-white flex flex-col px-6"
      style={{ 
        paddingTop: 'calc(env(safe-area-inset-top) + 1rem)',
        paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))'
      }}
    >
      {/* Header */}
      <button 
        onClick={onBack}
        disabled={isLoading || isForgotLoading}
        className="mb-8 p-2 -ml-2 active:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
      >
        <ChevronLeft size={28} className="text-black" />
      </button>

      {/* Title */}
      <h1 className="text-xl font-bold text-black mb-10 text-center">
        Insira a senha
      </h1>

      {/* Password Input Container */}
      <div className="relative mb-auto px-4">
        <div className="relative border-b border-gray-200 pb-2">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="6 a 16 caracteres"
            maxLength={16}
            disabled={isLoading || isForgotLoading}
            className="w-full text-center text-xl font-medium text-black placeholder-gray-300 focus:outline-none transition-colors pr-10 disabled:opacity-50"
          />
          <button 
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading || isForgotLoading}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-black p-1 active:opacity-50 disabled:opacity-50"
          >
            {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col gap-5 items-center">
        <button 
          disabled={isLoading || isForgotLoading}
          onClick={handleForgotPassword}
          className="text-[#FF5D3B] font-medium text-sm active:opacity-70 disabled:opacity-50"
        >
          Esqueci a senha
        </button>

        <button 
          disabled={!isNextEnabled}
          onClick={handleNext}
          className={`w-full h-[54px] rounded-xl text-lg font-bold transition-all flex items-center justify-center ${
            isNextEnabled 
              ? 'bg-[#FFD700] text-black active:scale-95 shadow-md' 
              : isLoading 
                ? 'bg-[#FFD700] text-black cursor-default'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <div className="flex gap-1 items-center justify-center h-full">
              <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
              <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
          ) : (
            "Próximo"
          )}
        </button>
      </div>

      {/* Loading Overlay */}
      {(isLoading || isForgotLoading) && (
        <div 
          className="absolute inset-0 z-[80] flex items-center justify-center bg-black/5 pointer-events-none"
        >
          <div className="bg-[#3a3a3f] px-6 py-5 rounded-md flex items-center gap-4 shadow-xl border border-white/5">
            {/* Custom iOS Spinner */}
            <div className="relative w-8 h-8">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute left-[14px] top-0 w-[3px] h-[8px] bg-white rounded-full origin-[1.5px_16px] animate-ios-spinner"
                  style={{
                    transform: `rotate(${i * 30}deg)`,
                    animationDelay: `${-1.1 + i * 0.1}s`,
                    opacity: 0.1 + (i / 12) * 0.9
                  }}
                />
              ))}
            </div>
            <span className="text-white text-[18px] font-normal tracking-tight">Carregando...</span>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes ios-spinner {
          0% { opacity: 1; }
          100% { opacity: 0.1; }
        }
        .animate-ios-spinner {
          animation: ios-spinner 1.2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default PasswordEntryPage;

