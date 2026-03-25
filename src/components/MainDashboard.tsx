
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import Sidebar from './Sidebar';
import SurgeZones from './SurgeZones';
import RewardCard from './RewardCard';
import { UserProfile, CategoryType } from '../App';
import RideRequest, { RideData } from './RideRequest';

interface MainDashboardProps {
  profile: UserProfile;
  isSearching?: boolean;
  currentPage?: string;
  onOpenProfile: () => void;
  onOpenVehicle: () => void;
  onOpenEdit: () => void;
  onConnect: () => void;
  onOpenPreferences?: () => void;
  onOpenCampaigns?: () => void;
  onOpenReferral?: () => void;
  onOpenSaque?: () => void;
  onAcceptRide?: (ride: RideData) => void;
  onRejectRide?: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

const CITY_ADDRESS_DATABASE: Record<string, string[]> = {
  "São Paulo": [
    "Av. Paulista, 1000 - Bela Vista, São Paulo",
    "Rua Augusta, 1500 - Consolação, São Paulo",
    "Rua Oscar Freire, 500 - Jardins, São Paulo",
    "Av. Brigadeiro Faria Lima, 2000 - Itaim Bibi, São Paulo",
    "Rua da Consolação, 2500 - Cerqueira César, São Paulo",
    "Av. Ipiranga, 200 - Centro, São Paulo",
    "Av. Rebouças, 3000 - Pinheiros, São Paulo",
    "Rua Domingos de Morais, 1800 - Vila Mariana, São Paulo"
  ],
  "Rio de Janeiro": [
    "Av. Atlântica, 1500 - Copacabana, Rio de Janeiro",
    "Rua Visconde de Pirajá, 300 - Ipanema, Rio de Janeiro",
    "Av. Vieira Souto, 100 - Ipanema, Rio de Janeiro",
    "Rua Jardim Botânico, 600 - Jardim Botânico, Rio de Janeiro",
    "Av. Rio Branco, 10 - Centro, Rio de Janeiro",
    "Av. das Américas, 5000 - Barra da Tijuca, Rio de Janeiro"
  ],
  "Belo Horizonte": [
    "Av. Afonso Pena, 1500 - Centro, Belo Horizonte",
    "Rua da Bahia, 1200 - Lourdes, Belo Horizonte",
    "Av. do Contorno, 6000 - Savassi, Belo Horizonte",
    "Av. Amazonas, 300 - Centro, Belo Horizonte",
    "Praça da Liberdade, 10 - Savassi, Belo Horizonte"
  ],
  "Fortaleza": [
    "Av. Beira Mar, 2500 - Meireles, Fortaleza",
    "Rua Monsenhor Tabosa, 1000 - Centro, Fortaleza",
    "Av. Washington Soares, 3000 - Edson Queiroz, Fortaleza",
    "Av. Dom Luís, 500 - Aldeota, Fortaleza",
    "Av. Santos Dumont, 1500 - Papicu, Fortaleza"
  ],
  "Salvador": [
    "Av. Sete de Setembro, 1200 - Barra, Salvador",
    "Rua Chile, 50 - Pelourinho, Salvador",
    "Av. Tancredo Neves, 1000 - Caminho das Árvores, Salvador",
    "Rua Carlos Gomes, 300 - Centro, Salvador",
    "Av. Oceânica, 2000 - Ondina, Salvador"
  ],
  "Manaus": [
    "Av. Eduardo Ribeiro, 500 - Centro, Manaus",
    "Rua Maceió, 1000 - Adrianópolis, Manaus",
    "Av. Djalma Batista, 2000 - Parque 10, Manaus",
    "Av. Constantino Nery, 1500 - Chapada, Manaus",
    "Av. Torquato Tapajós, 3000 - Flores, Manaus"
  ],
  "Recife": [
    "Av. Boa Viagem, 1500 - Boa Viagem, Recife",
    "Rua do Bom Jesus, 100 - Bairro do Recife, Recife",
    "Av. Agamenon Magalhães, 2000 - Santo Amaro, Recife",
    "Rua da Aurora, 500 - Santo Amaro, Recife",
    "Av. Conselheiro Aguiar, 3000 - Boa Viagem, Recife"
  ],
  "Porto Alegre": [
    "Av. Ipiranga, 2000 - Menino Deus, Porto Alegre",
    "Rua dos Andradas, 1000 - Centro Histórico, Porto Alegre",
    "Av. Nilo Peçanha, 1500 - Três Figueiras, Porto Alegre",
    "Av. Goethe, 200 - Rio Branco, Porto Alegre",
    "Av. Protásio Alves, 3000 - Petrópolis, Porto Alegre"
  ],
  "Brasília": [
    "Setor Comercial Sul, Quadra 4 - Asa Sul, Brasília",
    "Setor de Hotéis e Diversões Norte - Asa Norte, Brasília",
    "CLS 405 Bloco C - Asa Sul, Brasília",
    "Esplanada dos Ministérios - Zona Central, Brasília",
    "SCLN 202 Bloco B - Asa Norte, Brasília"
  ]
};

const GENERIC_STREETS = [
  "Av. Paulista", "Rua Augusta", "Av. Brasil", "Rua XV de Novembro", 
  "Av. Getúlio Vargas", "Rua Sete de Setembro", "Av. Rio Branco", "Rua Bahia",
  "Av. das Nações", "Rua Santa Catarina", "Av. Amazonas", "Rua da Consolação",
  "Av. Brigadeiro Faria Lima", "Rua Oscar Freire", "Av. Ipiranga", "Av. Rebouças",
  "Rua Domingos de Morais", "Av. Atlântica", "Rua Visconde de Pirajá", "Av. Vieira Souto",
  "Rua Jardim Botânico", "Av. das Américas", "Av. Afonso Pena", "Rua da Bahia",
  "Av. do Contorno", "Av. Beira Mar", "Rua Monsenhor Tabosa", "Av. Washington Soares",
  "Av. Dom Luís", "Av. Santos Dumont", "Av. Sete de Setembro", "Rua Chile",
  "Av. Tancredo Neves", "Rua Carlos Gomes", "Av. Oceânica", "Av. Eduardo Ribeiro",
  "Rua Maceió", "Av. Djalma Batista", "Av. Constantino Nery", "Av. Torquato Tapajós",
  "Av. Boa Viagem", "Rua do Bom Jesus", "Av. Agamenon Magalhães", "Rua da Aurora",
  "Av. Conselheiro Aguiar", "Av. Nilo Peçanha", "Av. Goethe", "Av. Protásio Alves"
];

const GENERIC_NEIGHBORHOODS = [
  "Centro", "Jardins", "Bela Vista", "Itaim Bibi", "Pinheiros", "Vila Mariana",
  "Copacabana", "Ipanema", "Leblon", "Barra da Tijuca", "Botafogo", "Savassi",
  "Lourdes", "Meireles", "Aldeota", "Papicu", "Barra", "Pelourinho", "Ondina",
  "Adrianópolis", "Parque 10", "Boa Viagem", "Santo Amaro", "Menino Deus",
  "Três Figueiras", "Petrópolis", "Asa Sul", "Asa Norte", "Lago Sul", "Lago Norte"
];

const CATEGORY_NAMES: Record<CategoryType, string> = {
  'POP': 'Pop',
  'MOTO': 'Moto',
  'PLUS': 'Plus',
  'BLACK': 'Black',
  'BICICLETA': 'Bicicleta',
  'COMFORT': 'Comfort',
  'ENTREGA': 'Entrega',
  'COMPARTILHADO': 'Compartilhado'
};

const PASSENGERS = [
  { name: "Danielli", rating: "4,86", rides: "272" },
  { name: "Ricardo", rating: "4,92", rides: "158" },
  { name: "Juliana", rating: "4,75", rides: "89" },
  { name: "Marcos", rating: "4,88", rides: "314" },
  { name: "Beatriz", rating: "4,95", rides: "42" },
  { name: "Felipe", rating: "4,90", rides: "124" },
  { name: "Camila", rating: "4,82", rides: "67" },
  { name: "Gustavo", rating: "4,85", rides: "203" },
  { name: "Larissa", rating: "4,97", rides: "15" },
  { name: "Tiago", rating: "4,78", rides: "189" },
  { name: "Fernanda", rating: "4,91", rides: "56" },
  { name: "Bruno", rating: "4,84", rides: "92" },
  { name: "Amanda", rating: "4,89", rides: "143" },
  { name: "Lucas", rating: "4,93", rides: "211" },
  { name: "Patrícia", rating: "4,80", rides: "78" }
];

const MainDashboard: React.FC<MainDashboardProps> = ({ 
  profile, 
  isSearching: externalSearching, 
  currentPage,
  onOpenProfile, 
  onOpenVehicle, 
  onOpenEdit, 
  onConnect,
  onOpenPreferences,
  onOpenCampaigns,
  onOpenReferral,
  onOpenSaque,
  onAcceptRide,
  onRejectRide,
  isSidebarOpen,
  setIsSidebarOpen
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [showRideRequest, setShowRideRequest] = useState(false);
  const [currentRideData, setCurrentRideData] = useState<RideData | null>(null);
  const [showPromoBanner, setShowPromoBanner] = useState(false);
  const [showRewardCard, setShowRewardCard] = useState(false);
  const [mapResetKey, setMapResetKey] = useState(0);
  const [availablePassengerIndices, setAvailablePassengerIndices] = useState<number[]>([]);
  const [staggerKey, setStaggerKey] = useState(0);
  
  useEffect(() => {
    // Trigger staggered animation when returning to dashboard
    if (currentPage === 'dashboard') {
      setStaggerKey(prev => prev + 1);
      
      // Reset visibility to trigger delayed entrance
      setShowPromoBanner(false);
      setShowRewardCard(false);
      
      const timer = setTimeout(() => setShowPromoBanner(true), 3000);
      const rewardTimer = setTimeout(() => setShowRewardCard(true), 4000);
      
      return () => {
        clearTimeout(timer);
        clearTimeout(rewardTimer);
      };
    } else if (currentPage === 'facial_scan') {
      // Hide cards immediately when starting the facial scan (clicked "Verificar agora")
      setShowPromoBanner(false);
      setShowRewardCard(false);
    }
  }, [currentPage]);

  useEffect(() => {
    // Trigger staggered animation when going online or on initial mount if already online
    if (externalSearching) {
      setStaggerKey(prev => prev + 1);
      
      // Reset visibility to ensure they are hidden at the start of searching
      setShowPromoBanner(false);
      setShowRewardCard(false);

      // Same delays as initial dashboard
      const promoTimer = setTimeout(() => setShowPromoBanner(true), 3000);
      const rewardTimer = setTimeout(() => setShowRewardCard(true), 4000);

      return () => {
        clearTimeout(promoTimer);
        clearTimeout(rewardTimer);
      };
    } else {
      // If offline, ensure they are hidden
      setShowPromoBanner(false);
      setShowRewardCard(false);
    }
  }, [externalSearching]);

  useEffect(() => {
    // Force map refresh when city or coordinates change
    setMapResetKey(prev => prev + 1);
  }, [profile.city, profile.lat, profile.lng]);
  
  const [usedAddressHistory, setUsedAddressHistory] = useState<string[]>([]);
  
  const searchingRef = useRef(externalSearching);
  useEffect(() => {
    searchingRef.current = externalSearching;
    if (!externalSearching) {
      setUsedAddressHistory([]);
    }
  }, [externalSearching]);

  const googleMapsUrl = useMemo(() => {
    const cityQuery = profile.city.split('-')[0].split('|')[0].trim();
    
    let baseUrl = '';
    if (profile.lat && profile.lng) {
      // Usar 'q' e 'll' para forçar o marcador e a visualização correta
      baseUrl = `https://maps.google.com/maps?q=${profile.lat},${profile.lng}&ll=${profile.lat},${profile.lng}&t=m&z=15&ie=UTF8&iwloc=near&output=embed&h=pt`;
    } else {
      // Fallback para busca por nome se não houver coordenadas
      baseUrl = `https://maps.google.com/maps?q=${encodeURIComponent(cityQuery + ', Brazil')}&t=m&z=14&ie=UTF8&iwloc=near&output=embed&h=pt`;
    }
    
    return `${baseUrl}&reset=${mapResetKey}`;
  }, [profile.city, profile.lat, profile.lng, mapResetKey]);

  const generateRandomRide = useCallback(() => {
    const basePrice = Math.random() * 15 + 12;
    const distKm = (Math.random() * 6 + 2).toFixed(1);
    
    const cityClean = profile.city.split('|')[0].trim();
    
    let allCityAddresses = CITY_ADDRESS_DATABASE[cityClean];
    
    if (!allCityAddresses) {
      // Generate realistic addresses for any city if not in database
      allCityAddresses = [];
      for (let i = 0; i < 20; i++) {
        const street = GENERIC_STREETS[Math.floor(Math.random() * GENERIC_STREETS.length)];
        const neighborhood = GENERIC_NEIGHBORHOODS[Math.floor(Math.random() * GENERIC_NEIGHBORHOODS.length)];
        allCityAddresses.push(`${street}, ${Math.floor(Math.random() * 2000 + 1)} - ${neighborhood}, ${cityClean}`);
      }
    }

    let availableAddresses = allCityAddresses.filter(addr => !usedAddressHistory.includes(addr));

    if (availableAddresses.length < 2) {
      availableAddresses = [...allCityAddresses];
      setUsedAddressHistory([]);
    }

    const getUniqueAddress = (currentAvailable: string[]) => {
      const idx = Math.floor(Math.random() * currentAvailable.length);
      const selected = currentAvailable[idx];
      return { selected, remaining: currentAvailable.filter((_, i) => i !== idx) };
    };

    const { selected: pickup, remaining: afterPickup } = getUniqueAddress(availableAddresses);
    const { selected: dest } = getUniqueAddress(afterPickup);

    setUsedAddressHistory(prev => [...prev, pickup, dest]);

    // Pick a passenger from available indices to ensure no repeats until all are used
    setAvailablePassengerIndices(prev => {
      const currentAvailable = prev.length > 0 ? prev : PASSENGERS.map((_, i) => i);
      const randomIndex = Math.floor(Math.random() * currentAvailable.length);
      const passengerIndex = currentAvailable[randomIndex];
      const passenger = PASSENGERS[passengerIndex];
      
      const newAvailable = currentAvailable.filter((_, i) => i !== randomIndex);
      
      const ride: RideData = {
        price: `R$ ${basePrice.toFixed(2).replace('.', ',')}`,
        kmPrice: `R$ ${(basePrice / parseFloat(distKm)).toFixed(2).replace('.', ',')}`,
        pickupTime: `${Math.floor(Math.random() * 5 + 2)}min`,
        pickupDist: `${Math.floor(Math.random() * 800 + 200)}m`,
        pickupAddress: pickup,
        destTime: `${Math.floor(Math.random() * 15 + 8)}min`,
        destDist: `${distKm}km`,
        destAddress: dest,
        multiplier: `x${(Math.random() * 0.4 + 1.2).toFixed(1)}`,
        bonus: `R$ ${(Math.random() * 5 + 2).toFixed(2).replace('.', ',')}`,
        categoryName: CATEGORY_NAMES[profile.category],
        passengerName: passenger.name,
        passengerRating: passenger.rating,
        passengerRides: passenger.rides
      };
      setCurrentRideData(ride);
      
      return newAvailable.length > 0 ? newAvailable : PASSENGERS.map((_, i) => i);
    });
  }, [profile.category, profile.city, usedAddressHistory]);

  useEffect(() => {
    if (externalSearching && !showRideRequest) {
      const timer = setTimeout(() => {
        if (searchingRef.current) {
          generateRandomRide();
          setShowRideRequest(true);
        }
      }, 14000); // Fixed at 14 seconds
      return () => clearTimeout(timer);
    }
  }, [externalSearching, showRideRequest, generateRandomRide]);

  const handleConnectClick = () => {
    if (!externalSearching && !isConnecting) {
      setIsConnecting(true);
      
      setTimeout(() => {
        setIsConnecting(false);
        onConnect();
      }, 6000);
    }
  };

  const handleRecenterMap = () => {
    setMapResetKey(prev => prev + 1);
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.4,
        delayChildren: 0.6
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    }
  };

  const topBarVariants: Variants = {
    hidden: { y: -20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    }
  };

  const rightButtonsVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.8
      }
    }
  };

  const rightButtonItemVariants: Variants = {
    hidden: { x: 20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    }
  };

  return (
    <div className="relative h-full w-full bg-[#f3f4f6] overflow-hidden font-sans">
      <Sidebar 
        profile={profile}
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onProfileClick={() => { onOpenProfile(); }}
        onVehicleClick={() => { onOpenVehicle(); }}
        onEditClick={() => { onOpenEdit(); }}
        onCampaignsClick={() => { onOpenCampaigns?.(); }}
        onReferralClick={() => { onOpenReferral?.(); }}
        onSaqueClick={() => { onOpenSaque?.(); }}
        onPreferencesClick={() => { onOpenPreferences?.(); }}
      />

      <div className="relative h-full w-full">
        <div className="absolute inset-0 z-0 bg-[#e5e7eb]">
          <div className="absolute top-[-150px] left-[-20%] w-[140%] h-[calc(100%+300px)]">
            <iframe
              key={mapResetKey}
              title="Map"
              width="100%"
              height="100%"
              frameBorder="0"
              style={{ border: 0, pointerEvents: 'auto', filter: 'grayscale(0.1) contrast(1.1)' }}
              src={googleMapsUrl}
              allowFullScreen
            ></iframe>
            <SurgeZones />
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] pointer-events-none">
            <div className="relative">
              {/* Radar Effect */}
              <div className="absolute inset-0 rounded-full bg-[#3B82F6] animate-radar-short"></div>
              <div className="w-[42px] h-[42px] bg-white rounded-full border-[3px] border-[#3B82F6] flex items-center justify-center shadow-[0_4px_15px_rgba(59,130,246,0.5)] relative z-10">
                <svg className="w-[24px] h-[24px] text-[#3B82F6]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div 
        className="absolute top-0 left-0 right-0 p-4 z-10 flex items-start justify-between bg-gradient-to-b from-black/20 to-transparent"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      >
        <button onClick={() => setIsSidebarOpen(true)} className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform">
          <svg className="w-6 h-6 text-[#212121]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="bg-[#1D2126] text-white px-8 py-3 rounded-full shadow-2xl flex flex-col items-center justify-center border border-white/10 active:scale-95 transition-transform cursor-pointer">
          <span className="text-[22px] font-[900] tracking-tight leading-none">R$ 0,00</span>
        </div>
        <div className="w-12"></div>
      </div>

      {showRewardCard && !showRideRequest && (
        <div 
          key="reward-card-wrapper" 
          className="absolute left-0 right-0 z-20 flex justify-center"
          style={{ top: '70px' }}
        >
          <RewardCard onClose={() => setShowRewardCard(false)} />
        </div>
      )}

      <div 
        className="absolute right-4 z-10 flex flex-col space-y-[10px]"
        style={{ bottom: 'calc(158px + env(safe-area-inset-bottom))' }}
      >
        <button 
          onClick={handleRecenterMap}
          className="w-[52px] h-[52px] bg-white rounded-[18px] shadow-lg flex items-center justify-center text-[#212121] active:scale-95 transition-transform border border-gray-100/50"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="7.5" stroke="#212121" strokeWidth="2.8"/>
            <circle cx="12" cy="12" r="2.2" fill="#212121"/>
            <rect x="10.8" y="0" width="2.4" height="4.5" rx="1" fill="#212121"/>
            <rect x="10.8" y="19.5" width="2.4" height="4.5" rx="1" fill="#212121"/>
            <rect x="0" y="10.8" width="4.5" height="2.4" rx="1" fill="#212121"/>
            <rect x="19.5" y="10.8" width="4.5" height="2.4" rx="1" fill="#212121"/>
          </svg>
        </button>
        <button 
          className="w-[52px] h-[52px] bg-white rounded-[18px] shadow-lg flex items-center justify-center text-[#212121] active:scale-95 transition-transform border border-gray-100/50"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 19H4V6.5C4 5.39543 4.89543 4.5 6 4.5H14C15.1046 4.5 16 5.39543 16 6.5V19Z" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 8H13" stroke="#212121" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M16 13L19.5 13C20.5 13 21 12.5 21 11.5V9C21 8.5 21.5 8 22 8C22.5 8 23 8.5 23 9V14.5C23 16 22 17 20.5 17C19 17 18.5 16 18.5 15" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button 
          className="w-[52px] h-[52px] bg-white rounded-[18px] shadow-lg flex items-center justify-center text-[#212121] active:scale-95 transition-transform border border-gray-100/50"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10.8 4L2.5 19H15.5" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M18.5 19L21.5 14" stroke="#212121" strokeWidth="2.8" strokeLinecap="round"/>
            <path d="M12 9V14" stroke="#212121" strokeWidth="2.8" strokeLinecap="round"/>
            <circle cx="12" cy="17.2" r="1.4" fill="#212121"/>
          </svg>
        </button>
        <button 
          className="w-[52px] h-[52px] bg-white rounded-[18px] shadow-lg flex items-center justify-center text-[#212121] active:scale-95 transition-transform border border-gray-100/50"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 8L12 11.5L20 8L12 4.5L4 8Z" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 13L12 16.5L20 13" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M6 17.5L12 20.5L18 17.5" stroke="#212121" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {showPromoBanner && !showRideRequest && (
          <motion.div 
            key="promo-banner"
            initial={{ y: 300, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 300, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute bottom-[95px] left-0 right-0 z-[30] px-4"
          >
            <div 
              className="relative w-full bg-[#FFD100] rounded-[24px] p-4 shadow-lg flex overflow-hidden"
            >
              <button 
                onClick={() => setShowPromoBanner(false)}
                className="absolute top-3 right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform z-30"
              >
                <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="relative z-20 w-[60%] flex flex-col justify-center">
                <h2 className="text-[18px] font-[1000] text-[#1D2126] leading-[1.1] tracking-tighter mb-4">
                  Ganhe <span className="font-black">R$1.500</span> indicando um motora pra 99!
                </h2>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-[#FF5E1E] rounded-full flex items-center justify-center shadow-md border border-white/10 shrink-0">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M5 9h3v10H5V9zm6-4h3v14h-3V5zm6 8h3v6h-3v-6z" />
                    </svg>
                  </div>
                  <div className="w-8 h-8 bg-[#FF5E1E] rounded-full flex items-center justify-center shadow-md border border-white/10 shrink-0">
                    <span className="text-white font-[1000] text-[14px]">R$</span>
                  </div>
                  <button 
                    onClick={() => onOpenReferral?.()}
                    className="bg-[#FF5E1E] text-white px-4 py-2 rounded-full font-[1000] text-[14px] shadow-lg active:scale-95 transition-transform ml-1 whitespace-nowrap"
                  >
                    Quero indicar
                  </button>
                </div>
              </div>

              <div className="absolute right-0 bottom-0 top-0 w-[45%] pointer-events-none z-10">
                 <div className="relative h-full w-full">
                    <img src="https://img.freepik.com/premium-photo/happy-young-black-man-using-smartphone-isolated-yellow_102671-5079.jpg?w=800" className="absolute left-[-15px] bottom-0 h-full w-auto object-cover z-0" alt="M1" />
                    <img src="https://img.freepik.com/premium-photo/portrait-mature-asian-man-isolated-yellow_102671-3315.jpg?w=800" className="absolute right-[-5px] bottom-0 h-[92%] w-auto object-cover z-10" alt="M2" />
                    <div className="absolute bottom-[25%] left-[-35px] bg-white/95 px-2 py-2 rounded-[14px] flex items-center space-x-2 shadow-xl border border-white/70 backdrop-blur-md z-20 transform scale-[0.65]">
                      <img src="https://i.pravatar.cc/100?u=driver_marcio_99" className="w-7 h-7 rounded-full border-2 border-white shadow-sm" alt="M" />
                      <div className="flex flex-col pr-1">
                        <div className="flex items-center space-x-1">
                          <span className="text-[#1D2126] font-[1000] text-[10px] font-black leading-tight">Márcio Aguiar</span>
                        </div>
                        <span className="text-[7px] text-gray-400 font-bold uppercase mt-0.5 tracking-tight">5.92 ★ +6.000 • 2+ anos</span>
                      </div>
                    </div>
                 </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showRideRequest && (
        <div 
          key="bottom-bar"
          className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.08)] z-40 flex flex-col items-center border-t border-gray-50"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 20px)', paddingTop: '0px' }}
        >
          <div className="w-10 h-1 bg-gray-200/60 rounded-full mb-0 mt-1"></div>
          <div className="w-full px-6 pb-0 flex items-center justify-between translate-y-[5px]">
              <button onClick={onOpenPreferences} className="w-12 h-12 flex items-center justify-center text-[#212121] active:scale-90 transition-transform rotate-90">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="7" y="4" width="2.5" height="16" rx="1.25" fill="#212121"/>
                  <rect x="14.5" y="4" width="2.5" height="16" rx="1.25" fill="#212121"/>
                  <circle cx="8.25" cy="10" r="3.5" fill="white" stroke="#212121" strokeWidth="2.5"/>
                  <circle cx="15.75" cy="15" r="3.5" fill="white" stroke="#212121" strokeWidth="2.5"/>
                </svg>
              </button>
              <button 
                onClick={handleConnectClick}
                style={{ fontFamily: "'Didi Sans', 'Inter', sans-serif" }}
                className={`flex-1 mx-3 h-[60px] rounded-[24px] flex items-center justify-center text-[22px] font-[1000] active:scale-[0.97] bg-[#FFD100] text-[#1D2126] ${
                  externalSearching 
                    ? 'animate-search-pulse' 
                    : 'shadow-lg shadow-yellow-200/40 transition-all'
                }`}
              >
                {isConnecting ? (
                  <div className="w-8 h-8 border-4 border-[#1D2126]/20 border-t-[#1D2126] rounded-full animate-spin"></div>
                ) : externalSearching ? (
                  "Buscando"
                ) : (
                  "Conectar"
                )}
              </button>
              <button className="w-12 h-12 flex items-center justify-center text-[#212121] active:scale-90 transition-transform">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 4C6 2.89543 6.89543 2 8 2H14L19 7V18C19 19.1046 18.1046 20 17 20H8C6.89543 20 6 19.1046 6 18V4Z" stroke="#212121" strokeWidth="2.5" strokeLinejoin="round"/>
                  <path d="M14 2V7H19" stroke="#212121" strokeWidth="2.5" strokeLinejoin="round"/>
                  <path d="M9 10H13" stroke="#212121" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M9 14H14" stroke="#212121" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M16 19L18 21L22 17" stroke="#212121" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
        </div>
      )}

      {showRideRequest && currentRideData && (
        <RideRequest 
          data={currentRideData}
          onAccept={() => { 
            setShowRideRequest(false); 
            onAcceptRide?.(currentRideData);
            setCurrentRideData(null); 
          }} 
          onReject={() => { 
            setShowRideRequest(false); 
            onRejectRide?.();
            setCurrentRideData(null); 
          }} 
        />
      )}

      <style>{`
        @keyframes radarShort {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-radar-short { animation: radarShort 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        @keyframes searchPulse {
          0%, 100% { 
            transform: scale(1); 
            filter: brightness(1);
            box-shadow: 0 10px 25px -5px rgba(255, 209, 0, 0.3);
          }
          50% { 
            transform: scale(1.06); 
            filter: brightness(1.35);
            box-shadow: 0 0 40px rgba(255, 209, 0, 0.7);
          }
        }
        .animate-search-pulse { animation: searchPulse 1.5s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default MainDashboard;
// Final sync check

