
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface VehicleLoadingPageProps {
  onComplete: () => void;
  onBack: () => void;
}

const VehicleLoadingPage: React.FC<VehicleLoadingPageProps> = ({ onComplete, onBack }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="h-full w-full bg-[#F7F8FA] flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="flex items-center px-4 py-3 bg-[#F7F8FA] border-b border-gray-200">
        <button onClick={onBack} className="p-1 -ml-1 active:scale-90 transition-transform">
          <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-[19px] font-bold text-gray-900 ml-4">Veículo</h1>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center -mt-24">
        {/* Car Icon */}
        <div className="mb-8 scale-[0.45]">
          <svg width="120" height="80" viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M105 35L95 15C93 10 88 8 83 8H37C32 8 27 10 25 15L15 35C8 36 5 40 5 45V65C5 68 7 70 10 70H15V75C15 78 17 80 20 80H30C33 80 35 78 35 75V70H85V75C85 78 87 80 90 80H100C103 80 105 78 105 75V70H110C113 70 115 68 115 65V45C115 40 112 36 105 35ZM30 20H90L98 35H22L30 20ZM25 60C21 60 18 57 18 53C18 49 21 46 25 46C29 46 32 49 32 53C32 57 29 60 25 60ZM95 60C91 60 88 57 88 53C88 49 91 46 95 46C99 46 102 49 102 53C102 57 99 60 95 60Z" fill="#E5E7EB" />
          </svg>
        </div>

        {/* Spinner Container */}
        <div className="bg-black w-14 h-14 rounded-[18px] flex items-center justify-center shadow-lg">
          <div className="relative w-8 h-8 scale-[0.85]">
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
        </div>
      </div>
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

export default VehicleLoadingPage;

