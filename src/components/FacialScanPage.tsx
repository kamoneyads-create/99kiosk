
import React, { useRef, useEffect, useState } from 'react';

interface FacialScanPageProps {
  profilePhoto: string;
  photoTransform?: string;
  verificationVideo?: string;
  videoTransform?: string;
  onClose: () => void;
  onComplete: () => void;
  isActive?: boolean;
}

const FacialScanPage: React.FC<FacialScanPageProps> = ({ profilePhoto, photoTransform, verificationVideo, videoTransform, onClose, onComplete, isActive = true }) => {
  const [progress, setProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video && verificationVideo && isActive) {
      // Se já terminou ou está quase no fim, pausa
      if (progress >= 98) {
        if (!video.paused) video.pause();
      } else {
        // Only call play if it's paused to avoid stuttering from repeated play() calls
        if (video.paused) {
          video.play().catch(() => {
            // Silently handle autoplay restriction
          });
        }
      }
    }
  }, [progress >= 98, verificationVideo, isActive]);

  useEffect(() => {
    if (!isActive) {
      // Delay reset to avoid flash during parent transition (300ms in App.tsx)
      const resetTimer = setTimeout(() => {
        setProgress(0);
        setIsFinished(false);
      }, 500);
      return () => clearTimeout(resetTimer);
    }

    let timer: NodeJS.Timeout;
    // Adiciona um delay de 1.3 segundos antes de iniciar o progresso
    const delayTimer = setTimeout(() => {
      const duration = 10000; // 10 segundos
      const intervalTime = 50;
      const increment = (intervalTime / duration) * 100;

      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setIsFinished(true);
            setTimeout(onComplete, 3000);
            return 100;
          }
          return prev + increment;
        });
      }, intervalTime);
    }, 1300);

    return () => {
      clearTimeout(delayTimer);
      if (timer) clearInterval(timer);
    };
  }, [onComplete, isActive]);

  // Cálculo para o círculo de progresso
  const radius = 136; // Um pouco maior que o raio do frame (280/2 = 140)
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="h-full w-full bg-white flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="flex items-center px-4 py-4 bg-white shrink-0">
        <button onClick={onClose} className="p-2 -ml-2 active:scale-90 transition-transform">
          <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-gray-900 mr-8">Reconhecimento facial</h1>
      </header>

      {/* Camera Content / Scanning Area */}
      <div className="flex-1 flex flex-col items-center pt-10">
        
        {/* Frame Circular Container */}
        <div className="relative w-[280px] h-[280px] flex items-center justify-center">
          
          {/* Progress Circle SVG */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="140"
              cy="140"
              r={radius}
              stroke="#EBF5FB"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="140"
              cy="140"
              r={radius}
              stroke="#3498DB"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              style={{ 
                strokeDashoffset,
                transition: 'stroke-dashoffset 0.1s linear'
              }}
              strokeLinecap="round"
            />
          </svg>

          {/* Photo Frame - Moldura restaurada conforme solicitado ("voltar o que era antes") */}
          <div className="w-[260px] h-[260px] rounded-full border-8 border-white shadow-xl overflow-hidden bg-gray-100 relative">
            {/* Foto de fundo (só visível se não houver vídeo para evitar atraso visual) */}
            {!verificationVideo && (
              <img 
                src={profilePhoto} 
                alt="Scan Target" 
                className="absolute inset-0 w-full h-full object-cover"
                style={{ transform: photoTransform }}
              />
            )}

            {/* Vídeo sobreposto (sempre visível e com preload) */}
            {(verificationVideo && !videoError) && (
              <video 
                ref={videoRef}
                src={verificationVideo} 
                autoPlay 
                muted 
                loop 
                playsInline
                webkit-playsinline="true"
                preload="auto"
                onError={() => setVideoError(true)}
                className="absolute inset-0 w-full h-full object-cover"
                style={{ transform: videoTransform }}
              />
            )}
            
            {/* Scanning Line Animation */}
            {progress < 100 && isActive && (
              <div 
                className="absolute left-0 w-full h-1 bg-blue-400/50 shadow-[0_0_15px_rgba(52,152,219,0.8)] z-10"
                style={{
                  top: `${progress}%`,
                  transition: 'top 0.1s linear'
                }}
              />
            )}
            
            {/* Overlay Texture */}
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]"></div>
          </div>
        </div>

        {/* Text Area */}
        <div className="text-center px-10 mt-12 space-y-2">
          {isFinished ? (
            <>
              <h2 className="text-2xl font-black text-green-600 tracking-tight animate-in zoom-in duration-300">
                Verificação concluída!
              </h2>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black text-[#2D2D2D] tracking-tight">
                Olhe diretamente para a câmera
              </h2>
              <p className="text-[#FF7676] text-lg font-bold">
                Centralize seu rosto na moldura
              </p>
            </>
          )}
        </div>
      </div>

      {/* Footer Icon */}
      <div className="flex justify-center pb-12 shrink-0">
        <div className="relative w-14 h-14">
          <svg viewBox="0 0 100 120" className={`w-full h-full transition-colors duration-500 ${progress === 100 ? 'text-green-500' : 'text-[#3498DB]'}`}>
            <path 
              d="M50 0 L90 20 L90 70 C90 100 50 120 50 120 C50 120 10 100 10 70 L10 20 L50 0 Z" 
              fill={progress === 100 ? '#E8F5E9' : '#EBF5FB'} 
              stroke="currentColor" 
              strokeWidth="4" 
            />
            <circle cx="50" cy="55" r="22" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="42" cy="50" r="3" fill="currentColor" />
            <circle cx="58" cy="50" r="3" fill="currentColor" />
            <path d="M40 65 Q50 75 60 65" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default FacialScanPage;

