
import React, { useState, useCallback } from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import { motion, AnimatePresence } from 'framer-motion';

interface CropModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  onCropComplete: (croppedAreaPixels: Area) => void;
  onConfirm: () => void;
}

const CropModal: React.FC<CropModalProps> = ({ 
  isOpen, 
  onClose, 
  mediaType, 
  mediaUrl, 
  onCropComplete,
  onConfirm 
}) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const onCropChange = (crop: Point) => {
    setCrop(crop);
  };

  const onZoomChange = (zoom: number) => {
    setZoom(zoom);
  };

  const handleCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    onCropComplete(croppedAreaPixels);
  }, [onCropComplete]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[100] bg-black flex flex-col"
        >
          <div className="relative flex-1">
            <Cropper
              image={mediaType === 'image' ? mediaUrl : undefined}
              video={mediaType === 'video' ? mediaUrl : undefined}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={onCropChange}
              onCropComplete={handleCropComplete}
              onZoomChange={onZoomChange}
            />
          </div>

          <div className="bg-white p-6 pb-10 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ajustar Zoom</label>
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e) => onZoomChange(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#2D3A72]"
              />
            </div>

            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="flex-1 py-4 bg-gray-100 text-gray-600 font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-transform"
              >
                Cancelar
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 py-4 bg-[#2D3A72] text-white font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-transform shadow-lg"
              >
                Confirmar
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CropModal;
