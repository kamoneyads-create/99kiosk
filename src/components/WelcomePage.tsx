import React from 'react';

interface WelcomePageProps {
  onLogin: () => void;
  onCreateAccount: () => void;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onLogin, onCreateAccount }) => {
  return (
    <div 
      className="absolute inset-0 z-[50] flex flex-col bg-gradient-to-b from-[#333333] to-[#1a1a1a] text-white px-8 pb-10"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)' }}
    >
      {/* Logo Section */}
      <div className="flex flex-col items-start mb-12">
        <h1 className="text-[80px] font-black text-[#FFD700] leading-none mb-6">99</h1>
        <h2 className="text-4xl font-bold mb-4">Bem-Vindo(a) à 99!</h2>
        <p className="text-lg text-gray-300 leading-tight">
          Este aplicativo é exclusivo para os nossos motoristas :)
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-4" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {/* Login Button */}
        <button 
          onClick={onLogin}
          className="w-full bg-[#FFD700] text-black font-bold py-4 rounded-md text-lg active:scale-95 transition-transform"
        >
          Entrar
        </button>

        {/* Create Account Button */}
        <button 
          onClick={onCreateAccount}
          className="w-full bg-transparent border border-gray-500 text-white font-bold py-4 rounded-md text-lg active:scale-95 transition-transform"
        >
          Criar minha conta
        </button>

        {/* Footer Text */}
        <p className="text-[11px] text-center text-gray-400 mt-6 leading-tight">
          Ao se cadastrar ou acessar sua conta, você concorda com os{' '}
          <span className="text-[#00A8E8] cursor-pointer">termos de uso</span> e a{' '}
          <span className="text-[#00A8E8] cursor-pointer">política de privacidade</span> deste aplicativo
        </p>
      </div>
    </div>
  );
};

export default WelcomePage;

