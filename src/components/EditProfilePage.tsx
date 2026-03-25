
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile, CategoryType, Vehicle } from '../App';
import { saveVideoToDB, deleteVideoFromDB, renameVideoInDB } from '../services/videoStorage';
import { deleteImageFromDB, renameImageInDB } from '../services/imageStorage';
import { saveProfileToDB, getProfileFromDB, deleteProfileFromDB } from '../services/profileStorage';

import CitySearchInput from './CitySearchInput';

interface EditProfilePageProps {
  profile: UserProfile;
  currentLoginId: string | null;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
  onSessionSwitch?: (sessionId: string) => void;
}

// Foto totalmente branca (Base64 de 1x1 pixel branco)
const WHITE_PLACEHOLDER = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

const SUGGESTED_VEHICLE_PHOTOS = [
  "https://iili.io/qxbbHCb.png",
  "https://iili.io/qxbDmu9.png",
  "https://iili.io/qxbbd6x.png",
  "https://iili.io/qxbDDy7.png",
  "https://iili.io/qxbbFaV.png",
  "https://iili.io/qxbbMF4.png",
  "https://iili.io/qxbbWS2.png",
  "https://iili.io/qxbbctn.png",
  "https://iili.io/qxbb1MG.png",
  "https://i.ibb.co/jvDmyQPv/image.png",
  "https://i.ibb.co/0RF8xQN9/image.png",
  "https://i.ibb.co/39ttjbtZ/image.png",
  "https://i.ibb.co/mVRT86RZ/image.png"
];

// Categorias originais completas para atuação do veículo
const ALL_CATEGORIES: CategoryType[] = [
  'POP', 'MOTO', 'PLUS', 'BLACK', 'BICICLETA', 'COMFORT', 'ENTREGA', 'COMPARTILHADO'
];

// Opções restritas apenas para a visualização na Rota 99
const ROTA_99_OPTIONS: { label: string; value: CategoryType }[] = [
  { label: 'CARRO', value: 'POP' },
  { label: 'MOTO', value: 'MOTO' },
  { label: 'BICICLETA', value: 'BICICLETA' }
];

const EditProfilePage: React.FC<EditProfilePageProps> = ({ profile, currentLoginId, onSave, onClose, onSessionSwitch }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [editingVehicleId, setEditingVehicleId] = useState<string>(profile.activeVehicleId);

  const [newVideoBlob, setNewVideoBlob] = useState<Blob | null>(null);
  const [videoRemoved, setVideoRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const vehiclePhotoRef = useRef<HTMLInputElement>(null);

  const currentVehicle = formData.vehicles.find(v => v.id === editingVehicleId) || formData.vehicles[0];

  const updateVehicle = (updates: Partial<Vehicle>) => {
    setFormData(prev => ({
      ...prev,
      vehicles: prev.vehicles.map(v => v.id === editingVehicleId ? { ...v, ...updates } : v)
    }));
  };

  const addNewVehicle = () => {
    const newId = `v_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const newVehicle: Vehicle = {
      id: newId,
      plate: "NOVO000",
      description: "Novo Veículo",
      color: "PRATA",
      category: 'POP',
      photo: WHITE_PLACEHOLDER
    };
    setFormData(prev => ({
      ...prev,
      vehicles: [...prev.vehicles, newVehicle]
    }));
    setEditingVehicleId(newId);
  };

  const removeVehicle = (id: string) => {
    if (formData.vehicles.length <= 1) return;
    setFormData(prev => {
      const filtered = prev.vehicles.filter(v => v.id !== id);
      return {
        ...prev,
        vehicles: filtered,
        activeVehicleId: prev.activeVehicleId === id ? filtered[0].id : prev.activeVehicleId
      };
    });
    if (editingVehicleId === id) {
      setEditingVehicleId(formData.vehicles.find(v => v.id !== id)?.id || '');
    }
  };

  const handlePhotoClick = () => fileInputRef.current?.click();
  const handleVideoClick = () => videoInputRef.current?.click();
  const handleVehiclePhotoClick = () => vehiclePhotoRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'photo' | 'vehiclePhoto' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      console.log(`File selected for ${field}:`, file.name, file.type, file.size);
      
      if (field === 'video') {
        // Revoga URL anterior se existir para evitar vazamento de memória
        if (formData.verificationVideo && formData.verificationVideo.startsWith('blob:')) {
          URL.revokeObjectURL(formData.verificationVideo);
        }
        
        const url = URL.createObjectURL(file);
        setFormData(prev => ({ 
          ...prev, 
          verificationVideo: url,
          videoTransform: 'scale(1) translate(0px, 0px)' // Reset transform for new video
        }));
        setNewVideoBlob(file);
        setVideoRemoved(false);
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (field === 'photo') {
          setFormData(prev => ({ 
            ...prev, 
            photo: reader.result as string,
            photoTransform: 'scale(1) translate(0px, 0px)' // Reset transform for new photo
          }));
        } else {
          updateVehicle({ photo: reader.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sessions, setSessions] = useState<string[]>([]);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [sessionToRename, setSessionToRename] = useState<string | null>(null);
  const [newSessionId, setNewSessionId] = useState("");
  const [isAddingSession, setIsAddingSession] = useState(false);
  const [addSessionName, setAddSessionName] = useState("");
  const [adjustingField, setAdjustingField] = useState<'photo' | 'video' | null>(null);

  const getTransformValues = (field: 'photo' | 'video') => {
    const transform = field === 'photo' ? formData.photoTransform : formData.videoTransform;
    let x = 0;
    let y = 0;
    let scale = 1;
    
    if (transform) {
      const scaleMatch = transform.match(/scale\((.+?)\)/);
      if (scaleMatch) scale = parseFloat(scaleMatch[1]);
      
      const translateMatch = transform.match(/translate\((.+)px, (.+)px\)/);
      if (translateMatch) {
        x = parseFloat(translateMatch[1]);
        y = parseFloat(translateMatch[2]);
      }
    }
    return { x, y, scale };
  };

  const updateTransform = (field: 'photo' | 'video', updates: { x?: number; y?: number; scale?: number }) => {
    const current = getTransformValues(field);
    const x = updates.x !== undefined ? updates.x : current.x;
    const y = updates.y !== undefined ? updates.y : current.y;
    const scale = updates.scale !== undefined ? updates.scale : current.scale;
    
    const newTransform = `scale(${scale}) translate(${x}px, ${y}px)`;
    setFormData(prev => ({
      ...prev,
      [field === 'photo' ? 'photoTransform' : 'videoTransform']: newTransform
    }));
  };

  const dragInfo = useRef<{ isDragging: boolean; startX: number; startY: number; initialX: number; initialY: number; field: 'photo' | 'video' | null }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    field: null
  });

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, field: 'photo' | 'video') => {
    const transform = field === 'photo' ? formData.photoTransform : formData.videoTransform;
    let initialX = 0;
    let initialY = 0;
    
    if (transform) {
      const match = transform.match(/translate\((.+)px, (.+)px\)/);
      if (match) {
        initialX = parseFloat(match[1]);
        initialY = parseFloat(match[2]);
      }
    }

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    dragInfo.current = {
      isDragging: true,
      startX: clientX,
      startY: clientY,
      initialX,
      initialY,
      field
    };
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragInfo.current.isDragging || !dragInfo.current.field) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const dx = clientX - dragInfo.current.startX;
    const dy = clientY - dragInfo.current.startY;

    const newX = dragInfo.current.initialX + dx;
    const newY = dragInfo.current.initialY + dy;

    const field = dragInfo.current.field;
    const currentTransform = field === 'photo' ? formData.photoTransform : formData.videoTransform;
    const scaleMatch = currentTransform?.match(/scale\((.+?)\)/);
    const scale = scaleMatch ? scaleMatch[1] : "1";

    const newTransform = `scale(${scale}) translate(${newX}px, ${newY}px)`;

    setFormData(prev => ({
      ...prev,
      [field === 'photo' ? 'photoTransform' : 'videoTransform']: newTransform
    }));
  };

  const handleDragEnd = () => {
    dragInfo.current.isDragging = false;
    dragInfo.current.field = null;
  };

  const updateScale = (field: 'photo' | 'video', newScale: number) => {
    const transform = field === 'photo' ? formData.photoTransform : formData.videoTransform;
    let x = 0;
    let y = 0;
    
    if (transform) {
      const match = transform.match(/translate\((.+)px, (.+)px\)/);
      if (match) {
        x = parseFloat(match[1]);
        y = parseFloat(match[2]);
      }
    }

    const newTransform = `scale(${newScale}) translate(${x}px, ${y}px)`;
    setFormData(prev => ({
      ...prev,
      [field === 'photo' ? 'photoTransform' : 'videoTransform']: newTransform
    }));
  };

  const getScale = (field: 'photo' | 'video') => {
    const transform = field === 'photo' ? formData.photoTransform : formData.videoTransform;
    const match = transform?.match(/scale\((.+?)\)/);
    return match ? parseFloat(match[1]) : 1;
  };

  const loadSessions = () => {
    const foundSessions: string[] = [];
    
    // Coletar todas as chaves primeiro para evitar problemas de mutação durante a iteração
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i));
    }

    keys.forEach(key => {
      if (key && key.startsWith('99_driver_profile_v5_')) {
        const sessionId = key.replace('99_driver_profile_v5_', '');
        if (sessionId && sessionId !== 'default') {
          foundSessions.push(sessionId);
        }
      }
    });
    
    // Remover duplicatas e ordenar
    const sortedSessions = [...new Set(foundSessions)].sort();
    
    // Garantir que a sessão atual fique em primeiro
    if (currentLoginId && sortedSessions.includes(currentLoginId)) {
      const otherSessions = sortedSessions.filter(s => s !== currentLoginId);
      setSessions([currentLoginId, ...otherSessions]);
    } else {
      setSessions(sortedSessions);
    }
  };

  useEffect(() => {
    setFormData(profile);
    setEditingVehicleId(profile.activeVehicleId);
    loadSessions();

    // Prevent zoom on mobile
    const meta = document.querySelector('meta[name="viewport"]');
    const originalContent = meta?.getAttribute('content');
    if (meta) {
      meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    }

    return () => {
      if (meta && originalContent) {
        meta.setAttribute('content', originalContent);
      }
    };
  }, [profile]);

  useEffect(() => {
    loadSessions();
  }, []);

  const handleDeleteSession = async (sessionId: string) => {
    localStorage.removeItem(`99_driver_profile_v5_${sessionId}`);
    await deleteProfileFromDB(sessionId);
    await deleteVideoFromDB(sessionId);
    
    // Clean up images from IndexedDB
    try {
      await deleteImageFromDB(`profile_photo_${sessionId}`);
      const savedData = await getProfileFromDB(sessionId);
      if (savedData && savedData.vehicles) {
        for (const v of savedData.vehicles) {
          await deleteImageFromDB(`vehicle_photo_${sessionId}_${v.id}`);
        }
      }
    } catch (e) {
      console.error("Erro ao limpar imagens do IndexedDB:", e);
    }

    if (sessionId === currentLoginId) {
      localStorage.removeItem('99_last_login_id');
      window.location.href = window.location.pathname; // Recarregamento mais limpo
    } else {
      loadSessions();
      setSessionToDelete(null);
    }
  };

  const handleDeleteAllSessions = async () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('99_driver_profile_v5_') || key === '99_last_login_id')) {
        keysToRemove.push(key);
        if (key.startsWith('99_driver_profile_v5_')) {
          const sessionId = key.replace('99_driver_profile_v5_', '');
          await deleteProfileFromDB(sessionId);
        }
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    window.location.href = window.location.pathname;
  };

  const handleRenameSession = async (oldId: string) => {
    if (!newSessionId.trim() || newSessionId === oldId) {
      setSessionToRename(null);
      return;
    }

    const newId = newSessionId.trim();
    const oldKey = `99_driver_profile_v5_${oldId}`;
    const newKey = `99_driver_profile_v5_${newId}`;

    const data = await getProfileFromDB(oldId);
    if (data) {
      await saveProfileToDB(newId, data);
      await deleteProfileFromDB(oldId);
      
      // Rename video and images
      await renameVideoInDB(oldId, newId);
      await renameImageInDB(`profile_photo_${oldId}`, `profile_photo_${newId}`);
      if (data.vehicles) {
        for (const v of data.vehicles) {
          await renameImageInDB(`vehicle_photo_${oldId}_${v.id}`, `vehicle_photo_${newId}_${v.id}`);
        }
      }
      
      localStorage.setItem(newKey, "indexeddb_stored");
      localStorage.removeItem(oldKey);

      if (oldId === currentLoginId) {
        localStorage.setItem('99_last_login_id', newId);
        if (onSessionSwitch) onSessionSwitch(newId);
      }
      loadSessions();
    }
    setSessionToRename(null);
    setNewSessionId("");
  };

  const handleAddSession = async () => {
    if (!addSessionName.trim()) {
      setIsAddingSession(false);
      return;
    }

    const sessionId = addSessionName.trim();
    const key = `99_driver_profile_v5_${sessionId}`;

    if (localStorage.getItem(key)) {
      alert("Esta sessão já existe!");
      return;
    }

    const defaultProfile = {
      name: "",
      photo: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&h=400&fit=crop",
      city: "São Paulo | SP | Brazil",
      lat: -23.5505,
      lng: -46.6333,
      vehicles: [{
        id: 'v1',
        plate: "",
        description: "",
        color: "",
        category: 'MOTO',
        photo: WHITE_PLACEHOLDER
      }],
      activeVehicleId: 'v1',
      rideType: 'MOTO',
      acceptanceRate: 100,
      completionRate: 100,
    };

    await saveProfileToDB(sessionId, defaultProfile);
    localStorage.setItem(key, "indexeddb_stored");
    loadSessions();
    setIsAddingSession(false);
    setAddSessionName("");
  };

  const handleAddAndSwitchSession = async () => {
    if (!addSessionName.trim()) return;
    
    const sessionId = addSessionName.trim();
    const key = `99_driver_profile_v5_${sessionId}`;

    if (localStorage.getItem(key)) {
      handleSwitchSession(sessionId);
      setAddSessionName("");
      return;
    }

    const defaultProfile = {
      name: "",
      photo: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&h=400&fit=crop",
      city: "São Paulo | SP | Brazil",
      lat: -23.5505,
      lng: -46.6333,
      vehicles: [{
        id: 'v1',
        plate: "",
        description: "",
        color: "",
        category: 'MOTO',
        photo: WHITE_PLACEHOLDER
      }],
      activeVehicleId: 'v1',
      rideType: 'MOTO',
      acceptanceRate: 100,
      completionRate: 100,
    };

    await saveProfileToDB(sessionId, defaultProfile);
    localStorage.setItem(key, "indexeddb_stored");
    localStorage.setItem('99_last_login_id', sessionId);
    
    if (onSessionSwitch) {
      onSessionSwitch(sessionId);
    }
    
    setAddSessionName("");
  };

  const handleSwitchSession = (sessionId: string) => {
    if (onSessionSwitch) {
      onSessionSwitch(sessionId);
    } else {
      localStorage.setItem('99_last_login_id', sessionId);
      window.location.href = window.location.pathname;
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      let finalData = { ...formData };
    
    if (videoRemoved) {
      try {
        await deleteVideoFromDB(currentLoginId || 'default');
        finalData.verificationVideo = undefined;
        console.log("Video deleted from IndexedDB successfully");
      } catch (e) {
        console.error("Error deleting video from IndexedDB:", e);
      }
    } else if (newVideoBlob) {
      try {
        // Limite mais conservador para mobile (50MB) para garantir sucesso
        if (newVideoBlob.size > 50 * 1024 * 1024) {
          alert("O vídeo é muito grande (limite 50MB). Tente um vídeo mais curto.");
          setIsSaving(false);
          return;
        }
        await saveVideoToDB(newVideoBlob, currentLoginId || 'default');
        
        // Após salvar, criamos uma nova URL do blob salvo para garantir que funcione
        const savedVideoUrl = URL.createObjectURL(newVideoBlob);
        finalData.verificationVideo = savedVideoUrl;
        
        console.log("Video saved to IndexedDB successfully");
      } catch (e) {
        console.error("Error saving video to IndexedDB:", e);
        alert("Erro ao salvar o vídeo. Tente um arquivo menor.");
      }
    }
    
    // Se a cidade mudou e não temos coordenadas, tentamos buscar uma última vez
    if (!finalData.lat || !finalData.lng) {
      try {
        const cleanCity = finalData.city.split('|')[0].trim();
        const query = encodeURIComponent(`${cleanCity}, Brazil`);
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
        const data = await res.json();
        if (data && data[0]) {
          finalData.lat = parseFloat(data[0].lat);
          finalData.lng = parseFloat(data[0].lon);
        }
      } catch (e) {
        console.error("Erro ao buscar coordenadas no salvamento:", e);
      }
    }
    
    setShowSuccess(true);
    setTimeout(() => {
      onSave(finalData);
      // Esconder a mensagem de sucesso após mais um tempo, já que permanecemos na página
      setTimeout(() => setShowSuccess(false), 2000);
    }, 1500);
  } catch (err) {
    console.error("Erro geral ao salvar:", err);
  } finally {
    setIsSaving(false);
  }
};

  return (
    <div 
      className="h-full w-full bg-[#F3F4F6] flex flex-col font-sans overflow-hidden overscroll-behavior-none relative touch-action-pan-y"
      style={{ touchAction: 'pan-y', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-32 left-6 right-6 z-[100] bg-green-500 text-white p-4 rounded-2xl shadow-xl flex items-center justify-center space-x-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-black uppercase tracking-widest text-sm">Perfil Atualizado!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjustment Modal */}
      <AnimatePresence>
        {adjustingField && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-end justify-center p-4 pointer-events-none"
          >
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-white w-full max-w-[320px] rounded-[20px] p-4 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] space-y-3 pointer-events-auto mb-4 border border-gray-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center">
                <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Ajustar {adjustingField === 'photo' ? 'Foto' : 'Vídeo'}</h3>
                <button onClick={() => setAdjustingField(null)} className="p-1 bg-gray-100 rounded-full active:scale-90 transition-transform">
                  <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Zoom</label>
                    <span className="text-[9px] font-black text-[#2D3A72]">{getTransformValues(adjustingField).scale.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range" min="1" max="4" step="0.01" 
                    value={getTransformValues(adjustingField).scale} 
                    onChange={(e) => updateTransform(adjustingField, { scale: parseFloat(e.target.value) })}
                    className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#FFD100]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Posição X</label>
                      <span className="text-[9px] font-black text-[#2D3A72]">{getTransformValues(adjustingField).x.toFixed(0)}px</span>
                    </div>
                    <input 
                      type="range" min="-200" max="200" step="1" 
                      value={getTransformValues(adjustingField).x} 
                      onChange={(e) => updateTransform(adjustingField, { x: parseFloat(e.target.value) })}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#FFD100]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Posição Y</label>
                      <span className="text-[9px] font-black text-[#2D3A72]">{getTransformValues(adjustingField).y.toFixed(0)}px</span>
                    </div>
                    <input 
                      type="range" min="-200" max="200" step="1" 
                      value={getTransformValues(adjustingField).y} 
                      onChange={(e) => updateTransform(adjustingField, { y: parseFloat(e.target.value) })}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#FFD100]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1 flex justify-center">
                <button 
                  onClick={() => updateTransform(adjustingField, { x: 0, y: 0, scale: 1 })}
                  className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg font-black uppercase tracking-widest text-[8px] active:scale-95 transition-all border border-gray-200"
                >
                  Restaurar Valores
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center px-4 py-4 bg-[#F3F4F6] border-b border-gray-100 shrink-0 sticky top-0 z-30 w-full" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1rem)' }}>
        <button onClick={onClose} className="p-2 -ml-2 active:scale-90 transition-transform">
          <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-black text-gray-900 ml-4">Editar Perfil</h1>
      </header>

      <div className="flex-1 p-6 overflow-y-auto space-y-8 pb-32">
        
        {/* Sessão Ativa */}
        <section className="space-y-4">
          <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Sessão</label>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">ID da Sessão Ativa</p>
              <div className="bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 flex items-center justify-between">
                {sessionToRename === (currentLoginId || 'default') ? (
                  <input 
                    autoFocus
                    type="text"
                    value={newSessionId}
                    onChange={(e) => setNewSessionId(e.target.value)}
                    onBlur={() => handleRenameSession(currentLoginId || 'default')}
                    onKeyDown={(e) => e.key === 'Enter' && handleRenameSession(currentLoginId || 'default')}
                    className="flex-1 text-sm font-black text-gray-900 bg-white border border-gray-200 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2D3A72]"
                  />
                ) : (
                  <div className="flex items-center justify-between flex-1">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-gray-900">{currentLoginId || 'Padrão'}</span>
                      {profile.name && (
                        <span className="text-[10px] font-bold text-gray-500">{profile.name}</span>
                      )}
                    </div>
                    <button 
                      onClick={() => {
                        setSessionToRename(currentLoginId || 'default');
                        setNewSessionId(currentLoginId || 'default');
                      }}
                      className="p-1 text-gray-400 hover:text-[#2D3A72] transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                  </div>
                )}
                <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100 uppercase ml-2">Ativa</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Criar e Entrar em Nova Sessão</p>
              <div className="flex items-center space-x-2">
                <input 
                  type="text"
                  placeholder="Nome da nova sessão..."
                  value={addSessionName}
                  onChange={(e) => setAddSessionName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAndSwitchSession()}
                  className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2D3A72] transition-all"
                />
                <button 
                  onClick={handleAddAndSwitchSession}
                  className="bg-[#2D3A72] text-white px-4 py-3 rounded-xl text-xs font-black uppercase active:scale-95 transition-transform shadow-sm"
                >
                  Criar
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Perfil Humano */}
        <section className="space-y-4">
          <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Motorista</label>
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
               <div className="flex flex-col items-center space-y-2">
                 <div className="relative group w-24 h-24 shrink-0">
                    <div 
                      className="w-full h-full rounded-full border-4 border-white shadow-md overflow-hidden bg-white active:scale-95 transition-transform relative"
                    >
                      <img 
                        src={formData.photo} 
                        alt="Perfil" 
                        className="w-full h-full object-cover pointer-events-none" 
                        style={{ transform: formData.photoTransform }}
                      />
                      <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <svg className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7l4-4m0 0l4 4m-4-4v18m0 0l-4-4m4 4l4-4" />
                        </svg>
                      </div>
                    </div>
                    <button 
                      onClick={handlePhotoClick}
                      className="absolute -top-1 -right-1 bg-white p-1.5 rounded-full shadow-md border border-gray-100 active:scale-90 transition-transform"
                    >
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      </svg>
                    </button>
                    <input type="file" ref={fileInputRef} onChange={(e) => handleFileChange(e, 'photo')} accept="image/*" className="hidden" />
                 </div>
                 <div className="w-24 px-1">
                    <button 
                      onClick={() => setAdjustingField('photo')}
                      className="w-full bg-gray-100 text-gray-700 py-1.5 rounded-lg font-black text-[9px] uppercase active:scale-95 transition-transform border border-gray-200"
                    >
                      Ajustar
                    </button>
                  </div>
               </div>

               {/* Opção de Vídeo para Verificação Facial */}
               <div className="flex flex-col items-center space-y-2">
                 <div className="relative group w-24 h-24 shrink-0">
                    <div 
                      className="w-full h-full rounded-full border-4 border-white shadow-md overflow-hidden bg-white active:scale-95 transition-transform flex items-center justify-center relative"
                    >
                      {formData.verificationVideo ? (
                        <video 
                          key={formData.verificationVideo}
                          src={formData.verificationVideo} 
                          className="w-full h-full object-cover pointer-events-none" 
                          style={{ transform: formData.videoTransform }}
                          autoPlay
                          muted
                          loop
                          playsInline
                          webkit-playsinline="true"
                          onLoadedData={(e) => (e.target as HTMLVideoElement).play()}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400" onClick={handleVideoClick}>
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v8a2 2 0 002 2z" />
                          </svg>
                          <span className="text-[8px] font-black uppercase mt-1">Vídeo</span>
                        </div>
                      )}
                      {formData.verificationVideo && (
                        <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <svg className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7l4-4m0 0l4 4m-4-4v18m0 0l-4-4m4 4l4-4" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={handleVideoClick}
                      className="absolute -top-1 -right-1 bg-white p-1.5 rounded-full shadow-md border border-gray-100 active:scale-90 transition-transform"
                    >
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2-2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <input 
                      type="file" 
                      ref={videoInputRef} 
                      onChange={(e) => handleFileChange(e, 'video')} 
                      accept="video/*" 
                      className="hidden" 
                    />
                 </div>
                 {formData.verificationVideo && (
                   <div className="w-24 px-1">
                     <button 
                      onClick={() => setAdjustingField('video')}
                      className="w-full bg-gray-100 text-gray-700 py-1.5 rounded-lg font-black text-[9px] uppercase active:scale-95 transition-transform border border-gray-200"
                    >
                      Ajustar
                    </button>
                   </div>
                 )}
               </div>
            </div>

            <div className="space-y-2">
               {formData.verificationVideo && (
                 <div className="flex items-center justify-between ml-2">
                   <p className="text-[9px] font-bold text-green-600 uppercase tracking-tight">
                     ✓ Vídeo de verificação carregado
                   </p>
                   <button 
                     onClick={() => {
                       setFormData(prev => ({ ...prev, verificationVideo: undefined }));
                       setVideoRemoved(true);
                       setNewVideoBlob(null);
                     }}
                     className="text-[9px] font-black text-red-500 uppercase tracking-tight hover:underline"
                   >
                     Remover Vídeo
                   </button>
                 </div>
               )}
               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Dados Pessoais</span>
               <InputField label="Nome Completo" name="name" value={formData.name} onChange={(e) => setFormData(p => ({...p, name: e.target.value}))} />
            </div>
          </div>
          <CitySearchInput 
            label="Cidade" 
            value={formData.city} 
            onChange={(val, lat, lng) => setFormData(p => ({
              ...p, 
              city: val, 
              lat: lat, 
              lng: lng
            }))} 
          />
        </section>

        {/* Categoria Rota 99 */}
        <section className="space-y-4">
          <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Tipo de Veículo (Rota 99)</label>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 font-bold mb-3">Escolha como você aparece na Rota 99</p>
            <div className="grid grid-cols-3 gap-2">
              {ROTA_99_OPTIONS.map((opt) => (
                <button
                  key={`rota-${opt.value}`}
                  onClick={() => setFormData(prev => ({ ...prev, rideType: opt.value }))}
                  className={`py-3 px-2 rounded-xl text-[11px] font-black transition-all border ${formData.rideType === opt.value ? 'bg-[#2D3A72] text-white border-[#2D3A72] shadow-md' : 'bg-gray-50 text-gray-400 border-transparent hover:border-gray-200'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Taxas de Desempenho */}
        <section className="space-y-4">
          <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Taxas de Desempenho</label>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-black text-gray-900">Aceitação: {formData.acceptanceRate}%</p>
              <p className="text-sm font-black text-gray-900">Finalização: {formData.completionRate}%</p>
            </div>
            <button 
              onClick={() => setFormData(prev => ({ ...prev, acceptanceRate: 100, completionRate: 100 }))}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-xl font-black text-[10px] uppercase active:scale-95 transition-transform"
            >
              Resetar Taxas
            </button>
          </div>
        </section>

        {/* Gerenciamento de Veículos */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
             <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Meus Veículos</label>
             <button onClick={addNewVehicle} className="text-[#FF5E1E] font-black text-xs uppercase hover:underline">+ Adicionar</button>
          </div>
          
          <div className="flex space-x-3 overflow-x-auto pb-2 no-scrollbar">
            {formData.vehicles.map((v, idx) => (
              <button 
                key={`veh-${v.id}-${idx}`}
                onClick={() => setEditingVehicleId(v.id)}
                className={`min-w-[140px] p-4 rounded-2xl border-2 transition-all flex flex-col items-center text-center ${editingVehicleId === v.id ? 'border-[#FFD100] bg-white shadow-md' : 'border-transparent bg-gray-100 opacity-60'}`}
              >
                <img src={v.photo} className="w-16 h-12 object-contain mb-2" alt="V" />
                <span className="text-[10px] font-black text-gray-900 truncate w-full uppercase">{v.plate}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase">{v.category}</span>
              </button>
            ))}
          </div>

          {/* Dados do Veículo Selecionado para Edição */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 space-y-6 animate-in fade-in duration-300">
             <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-6">
                <div className="w-full md:w-32 h-32 relative group order-1 md:order-2">
                   <div 
                    onClick={handleVehiclePhotoClick}
                    className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-[#FFD100] hover:bg-yellow-50/30 transition-all overflow-hidden relative group bg-white"
                   >
                     <img src={currentVehicle.photo} alt="Veículo" className="w-full h-full object-contain p-2" referrerPolicy="no-referrer" />
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Trocar Foto</span>
                     </div>
                   </div>
                   <input type="file" ref={vehiclePhotoRef} onChange={(e) => handleFileChange(e, 'vehiclePhoto')} accept="image/*" className="hidden" />
                </div>

                <div className="space-y-4 flex-1 w-full order-2 md:order-1">
                   <div className="flex flex-col space-y-2 mb-4">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Fotos Sugeridas</span>
                      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                         {SUGGESTED_VEHICLE_PHOTOS.map((url, idx) => (
                            <button
                               key={`suggested-photo-${idx}`}
                               onClick={() => updateVehicle({ photo: url })}
                               className={`w-14 h-14 rounded-lg border-2 overflow-hidden shrink-0 transition-all ${currentVehicle.photo === url ? 'border-[#FFD100] shadow-sm' : 'border-gray-100 hover:border-gray-300'}`}
                            >
                               <img src={url} alt={`Sugestão ${idx}`} className="w-full h-full object-contain p-1" referrerPolicy="no-referrer" />
                            </button>
                         ))}
                      </div>
                   </div>
                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Dados do Veículo</span>
                   <InputField 
                    label="Placa" 
                    name="plate" 
                    value={currentVehicle.plate} 
                    onChange={(e) => {
                      let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                      if (val.length > 3) {
                        val = val.slice(0, 3) + '-' + val.slice(3, 7);
                      }
                      updateVehicle({plate: val});
                    }} 
                   />
                   <InputField 
                    label="Modelo" 
                    name="description" 
                    value={currentVehicle.description} 
                    onChange={(e) => updateVehicle({description: e.target.value})} 
                   />
                   <InputField 
                    label="Cor" 
                    name="color" 
                    value={currentVehicle.color} 
                    onChange={(e) => {
                      const input = e.target.value.toUpperCase();
                      const raw = input.replace(/[()]/g, '');
                      
                      // Se o usuário está apagando e o que sobrou é o mesmo valor "raw" de antes,
                      // significa que ele apagou o parêntese de fechamento. 
                      // Nesse caso, forçamos a exclusão do último caractere real também.
                      if (input.length < currentVehicle.color.length && raw === currentVehicle.color.replace(/[()]/g, '')) {
                        const newRaw = raw.slice(0, -1);
                        updateVehicle({color: newRaw ? `(${newRaw})` : ''});
                      } else {
                        updateVehicle({color: raw ? `(${raw})` : ''});
                      }
                    }} 
                   />
                </div>
             </div>

             {/* Categorias - Voltado ao Original conforme solicitado */}
             <div className="space-y-3">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Categoria de Atuação</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ALL_CATEGORIES.map((cat) => (
                      <button 
                        key={`veh-cat-${cat}`}
                        onClick={() => updateVehicle({category: cat})}
                        className={`py-3 px-1 rounded-xl text-[10px] font-black transition-all border ${currentVehicle.category === cat ? 'bg-[#FFD100] text-gray-900 border-[#FFD100] shadow-sm' : 'bg-gray-50 text-gray-400 border-transparent hover:border-gray-200'}`}
                      >
                        {cat}
                      </button>
                    ))}
                </div>
             </div>

             {formData.vehicles.length > 1 && (
                <button 
                  onClick={() => removeVehicle(currentVehicle.id)}
                  className="w-full py-4 text-red-500 font-black text-xs uppercase tracking-widest border border-red-50 hover:bg-red-50/30 rounded-xl transition-colors mt-4"
                >
                  Remover este veículo da lista
                </button>
             )}
          </div>
        </section>

        {/* Gerenciamento de Sessões */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
             <div className="flex items-center space-x-2">
               <label className="text-xs font-[900] text-gray-400 uppercase tracking-widest">Sessões Salvas</label>
               <button 
                 onClick={() => setIsAddingSession(true)}
                 className="bg-[#2D3A72] text-white p-1 rounded-full active:scale-90 transition-transform"
               >
                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
                 </svg>
               </button>
             </div>
             {!confirmDeleteAll ? (
               <button 
                 onClick={() => setConfirmDeleteAll(true)} 
                 className="text-red-500 font-black text-xs uppercase hover:underline"
               >
                 Excluir Todas
               </button>
             ) : (
               <div className="flex items-center space-x-2">
                 <button onClick={handleDeleteAllSessions} className="text-red-600 font-black text-[10px] uppercase bg-red-50 px-2 py-1 rounded-lg">Confirmar</button>
                 <button onClick={() => setConfirmDeleteAll(false)} className="text-gray-400 font-black text-[10px] uppercase">Cancelar</button>
               </div>
             )}
          </div>
          
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
            {isAddingSession && (
              <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-xl border border-blue-100 animate-in slide-in-from-top-2 duration-200">
                <input 
                  autoFocus
                  type="text"
                  placeholder="ID da nova sessão"
                  value={addSessionName}
                  onChange={(e) => setAddSessionName(e.target.value)}
                  onBlur={() => !addSessionName.trim() && setIsAddingSession(false)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSession()}
                  className="flex-1 text-xs font-black text-gray-900 bg-white border border-gray-200 px-2 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button 
                  onClick={handleAddSession}
                  className="bg-[#2D3A72] text-white px-3 py-2 rounded-md text-[10px] font-black uppercase"
                >
                  Add
                </button>
                <button 
                  onClick={() => {
                    setIsAddingSession(false);
                    setAddSessionName("");
                  }}
                  className="text-gray-400 font-black text-[10px] uppercase"
                >
                  X
                </button>
              </div>
            )}

            {sessions.length === 0 && !isAddingSession ? (
              <p className="text-xs text-gray-400 font-bold text-center py-4">Nenhuma outra sessão encontrada</p>
            ) : (
              sessions.map((sessionId, idx) => (
                <div key={`session-${sessionId}-${idx}`} className="flex flex-col p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      {sessionToRename === sessionId ? (
                        <input 
                          autoFocus
                          type="text"
                          value={newSessionId}
                          onChange={(e) => setNewSessionId(e.target.value)}
                          onBlur={() => handleRenameSession(sessionId)}
                          onKeyDown={(e) => e.key === 'Enter' && handleRenameSession(sessionId)}
                          className="text-xs font-black text-gray-900 bg-white border border-gray-200 px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        />
                      ) : (
                        <span className="text-base font-black text-gray-900">{sessionId}</span>
                      )}
                      {sessionId === currentLoginId && (
                        <div className="flex flex-col">
                          <span className="text-[8px] font-black text-green-600 uppercase">Sessão Atual</span>
                          {profile.name && (
                            <span className="text-[10px] font-bold text-gray-500 mt-0.5">{profile.name}</span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      {sessionToRename !== sessionId && !sessionToDelete && (
                        <div className="flex items-center space-x-1">
                          {sessionId !== currentLoginId && (
                            <button 
                              onClick={() => handleSwitchSession(sessionId)}
                              className="bg-[#2D3A72] text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase active:scale-95 transition-transform"
                            >
                              Entrar
                            </button>
                          )}
                          <button 
                            onClick={() => {
                              setSessionToRename(sessionId);
                              setNewSessionId(sessionId);
                            }}
                            className="p-2 text-gray-400 hover:text-[#2D3A72] hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                        </div>
                      )}

                      {sessionToDelete === sessionId ? (
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleDeleteSession(sessionId)}
                            className="text-red-600 font-black text-[9px] uppercase bg-red-100 px-2 py-1 rounded-md"
                          >
                            Sim
                          </button>
                          <button 
                            onClick={() => setSessionToDelete(null)}
                            className="text-gray-400 font-black text-[9px] uppercase"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        !sessionToRename && (
                          <button 
                            onClick={() => setSessionToDelete(sessionId)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>

      {/* Botão Salvar Fixo */}
      <div className="p-6 bg-white border-t border-gray-100 absolute bottom-0 left-0 right-0 z-40">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="w-full bg-[#FFD100] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none text-[#1D2126] font-[900] py-5 rounded-2xl text-[20px] active:scale-[0.98] transition-all shadow-xl shadow-yellow-200/50 flex items-center justify-center"
        >
          {isSaving ? (
            <div className="flex items-center space-x-2">
              <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Salvando...</span>
            </div>
          ) : "Salvar Alterações"}
        </button>
      </div>
    </div>
  );
};

const InputField: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ label, name, value, onChange }) => (
  <div className="flex flex-col space-y-1.5">
    <span className="text-[11px] font-[900] text-gray-500 uppercase ml-2 tracking-wider">{label}</span>
    <input 
      type="text" 
      name={name}
      value={value}
      onChange={onChange}
      className="w-full bg-white border border-gray-200 px-5 py-3.5 rounded-2xl text-base font-bold text-[#212121] focus:outline-none focus:ring-4 focus:ring-yellow-400/20 transition-all shadow-sm"
    />
  </div>
);

export default EditProfilePage;

