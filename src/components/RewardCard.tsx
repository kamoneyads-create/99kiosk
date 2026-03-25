
import React from 'react';
import { motion, useAnimation, PanInfo } from 'framer-motion';

interface RewardCardProps {
  onClose: () => void;
}

const RewardCard: React.FC<RewardCardProps> = ({ onClose }) => {
  const controls = useAnimation();

  React.useEffect(() => {
    controls.start({ y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } });
  }, [controls]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    // If dragged up significantly, close it
    // info.offset.y is the distance from the start of the drag
    if (info.offset.y < -40 || info.velocity.y < -300) {
      controls.start({ y: -300, opacity: 0, transition: { duration: 0.3 } }).then(onClose);
    } else {
      // Snap back to original position
      controls.start({ y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }
  };

  return (
    <motion.div
      drag="y"
      dragConstraints={{ top: -500, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      animate={controls}
      initial={{ y: -150, opacity: 0 }}
      exit={{ y: -150, opacity: 0 }}
      className="w-[88%] mx-auto mt-2 z-20 cursor-grab active:cursor-grabbing"
    >
      <div className="bg-[#FFF4C2] rounded-t-[20px] px-3 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 relative">
            {/* Gold Coin Icon */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFD700] to-[#B8860B] rounded-full shadow-md flex items-center justify-center border border-white/20">
              <span className="text-white font-black text-base shadow-sm">$</span>
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#FFD700] rounded-full border border-white/50 shadow-sm" />
          </div>
          <h3 className="text-[17px] font-[1000] text-[#4A3B00] tracking-tight">
            Recompensa (1)
          </h3>
        </div>
        <div className="flex items-center text-[13px] font-bold text-[#4A3B00]">
          <span>Ganhe até </span>
          <span className="text-[#FF4D4D] ml-1">R$240</span>
          <svg className="w-3.5 h-3.5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      <div className="bg-white rounded-b-[20px] p-4 shadow-xl flex flex-col items-center relative">
        <div className="w-full flex justify-between items-start mb-1">
          <div className="flex flex-col">
            <span className="text-[28px] font-black text-gray-900 leading-none">R$40</span>
            <span className="text-[13px] font-bold text-gray-400 mt-1.5">Termina às 23:59</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[16px] font-bold text-gray-900">0/10 solicitação(ões)</span>
            <div className="w-32 h-2.5 bg-[#E5E5E5] rounded-full mt-2.5 overflow-hidden">
               <div className="w-0 h-full bg-gray-300 rounded-full" />
            </div>
          </div>
        </div>

        {/* Drag Handle */}
        <div className="w-12 h-1 bg-gray-400/60 rounded-full mt-3 mb-0.5" />
      </div>
    </motion.div>
  );
};

export default RewardCard;
