import React, { useState } from 'react';
import { ChevronLeft, Eye, EyeOff } from 'lucide-react';

interface ForgotPasswordPageProps {
  onBack: () => void;
  onUpdate: () => void;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onBack, onUpdate }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isUpdateEnabled = currentPassword.length > 0 && newPassword.length > 0 && confirmPassword.length > 0;

  return (
    <div 
      className="absolute inset-0 z-[100] bg-white flex flex-col px-6 overflow-y-auto"
      style={{ 
        paddingTop: 'calc(env(safe-area-inset-top) + 1rem)',
        paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))'
      }}
    >
      {/* Header */}
      <button 
        onClick={onBack}
        className="mb-6 p-2 -ml-2 active:bg-gray-100 rounded-full transition-colors w-fit"
      >
        <ChevronLeft size={28} className="text-black" />
      </button>

      {/* Title */}
      <h1 className="text-2xl font-bold text-[#0D1B3E] mb-2">
        Senha
      </h1>

      {/* Description */}
      <p className="text-[#6B7280] text-sm leading-relaxed mb-8">
        Sua senha deve ter pelo menos 8 caracteres, e pelo menos um número e um caractere não numérico
      </p>

      {/* Form Fields */}
      <div className="flex flex-col gap-6 mb-8">
        {/* Current Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[#374151] font-semibold text-sm">Senha atual</label>
          <div className="relative">
            <input
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-[#F3F4F6] rounded-xl py-3 px-4 pr-12 text-base text-black focus:outline-none"
            />
            <button 
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
            >
              {showCurrent ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[#374151] font-semibold text-sm">Nova senha</label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-[#F3F4F6] rounded-xl py-3 px-4 pr-12 text-base text-black focus:outline-none"
            />
            <button 
              onClick={() => setShowNew(!showNew)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
            >
              {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[#374151] font-semibold text-sm">Confirme a nova senha</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-[#F3F4F6] rounded-xl py-3 px-4 pr-12 text-base text-black focus:outline-none"
            />
            <button 
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
            >
              {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Footer Button */}
      <div className="mt-auto flex justify-center">
        <button 
          disabled={!isUpdateEnabled}
          onClick={onUpdate}
          className={`w-full max-w-[280px] h-[50px] rounded-full text-base font-bold transition-all flex items-center justify-center ${
            isUpdateEnabled 
              ? 'bg-[#FFD700] text-black active:scale-95 shadow-md' 
              : 'bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed'
          }`}
        >
          Atualizar
        </button>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
