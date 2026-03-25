
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Splash from './components/Splash';
import MainDashboard from './components/MainDashboard';
import ProfilePage from './components/ProfilePage';
import PublicProfile from './components/PublicProfile';
import VehiclePage from './components/VehiclePage';
import EditProfilePage from './components/EditProfilePage';
import FacialRecognitionPage from './components/FacialRecognitionPage';
import FacialScanPage from './components/FacialScanPage';
import PreferencesPage from './components/PreferencesPage';
import StatusTestPage from './components/StatusTestPage';
import CampaignsPage from './components/CampaignsPage';
import Conta99Page from './components/Conta99Page';
import PixTransferPage from './components/PixTransferPage';
import ReferralPage from './components/ReferralPage';
import NavigationPage from './components/NavigationPage';
import WelcomePage from './components/WelcomePage';
import PhoneEntryPage from './components/PhoneEntryPage';
import PasswordEntryPage from './components/PasswordEntryPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import VehicleLoadingPage from './components/VehicleLoadingPage';
import Sidebar from './components/Sidebar';
import SkeletonWrapper from './components/SkeletonWrapper';
import { RideData } from './components/RideRequest';
import { getVideoFromDB, saveVideoToDB } from './services/videoStorage';
import { saveImageToDB, getImageFromDB } from './services/imageStorage';
import { saveProfileToDB, getProfileFromDB } from './services/profileStorage';

export type CategoryType = 'POP' | 'MOTO' | 'PLUS' | 'BLACK' | 'BICICLETA' | 'COMFORT' | 'ENTREGA' | 'COMPARTILHADO';

export interface Vehicle {
  id: string;
  plate: string;
  description: string;
  color: string;
  category: CategoryType;
  photo: string;
}

export interface UserProfile {
  name: string;
  photo: string;
  city: string;
  lat?: number;
  lng?: number;
  vehicles: Vehicle[];
  activeVehicleId: string;
  rideType: CategoryType;
  acceptanceRate: number;
  completionRate: number;
  verificationVideo?: string;
  photoTransform?: string;
  videoTransform?: string;
  // Legacy fields for compatibility
  vehiclePlate?: string;
  vehicleDesc?: string;
  vehicleColor?: string;
  category?: CategoryType;
  vehiclePhoto?: string;
}

const STORAGE_KEY_PREFIX = '99_driver_profile_v5_';

const getStorageKey = (loginId: string) => `${STORAGE_KEY_PREFIX}${loginId}`;

const WHITE_PLACEHOLDER = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

const INITIAL_VEHICLE: Vehicle = {
  id: 'v1',
  plate: "",
  description: "",
  color: "",
  category: 'MOTO',
  photo: WHITE_PLACEHOLDER 
};

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  photo: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&h=400&fit=crop",
  city: "São Paulo | SP | Brazil",
  lat: -23.5505,
  lng: -46.6333,
  vehicles: [INITIAL_VEHICLE],
  activeVehicleId: 'v1',
  rideType: 'MOTO',
  acceptanceRate: 100,
  completionRate: 100,
};

// Main App Component
const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [currentPage, setCurrentPage] = useState<'welcome' | 'phone_entry' | 'password_entry' | 'forgot_password' | 'dashboard' | 'profile' | 'public_profile' | 'vehicle' | 'vehicle_loading' | 'edit' | 'facial_intro' | 'facial_scan' | 'preferences' | 'status_test' | 'campaigns' | 'conta99' | 'pix_transfer' | 'navigation' | 'referral'>('welcome');
  const [currentLoginId, setCurrentLoginId] = useState<string | null>(() => {
    return localStorage.getItem('99_last_login_id');
  });
  const [acceptedRide, setAcceptedRide] = useState<RideData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isVerifiedInSession, setIsVerifiedInSession] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [isSkeletonActive, setIsSkeletonActive] = useState(false);
  
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [visitedPages, setVisitedPages] = useState<Record<string, boolean>>({});

  // Track visited pages - mark as visited only when LEAVING the page
  useEffect(() => {
    return () => {
      if (currentPage !== 'dashboard' && currentPage !== 'welcome' && currentPage !== 'phone_entry' && currentPage !== 'password_entry') {
        setVisitedPages(prev => ({ ...prev, [currentPage]: true }));
      }
    };
  }, [currentPage]);

  // Consolidate profile loading logic
  useEffect(() => {
    const loadProfile = async () => {
      if (!currentLoginId) {
        console.log("No currentLoginId, skipping profile load");
        setIsLoaded(true);
        return;
      }

      setIsLoaded(false);
      console.log("Loading profile for:", currentLoginId);
      try {
        const savedProfile = await getProfileFromDB(currentLoginId);
        
        if (savedProfile) {
          console.log("Profile found in DB for:", currentLoginId);
          // Load video separately from its own store
          const videoBlob = await getVideoFromDB(currentLoginId);
          let videoUrl: string | undefined = undefined;
          if (videoBlob) {
            console.log("Video blob found in DB, size:", videoBlob.size);
            videoUrl = URL.createObjectURL(videoBlob);
          } else {
            console.log("No video blob found in DB for:", currentLoginId);
          }

          setProfile({ 
            ...DEFAULT_PROFILE, 
            ...savedProfile,
            // Prefer the current session's blob URL, or keep remote URL if not a blob
            verificationVideo: videoUrl || (savedProfile.verificationVideo?.startsWith('blob:') ? undefined : savedProfile.verificationVideo)
          });
        } else {
          console.log("No profile found in DB, using default");
          setProfile(DEFAULT_PROFILE);
        }
        
        // Update last login ID in localStorage
        localStorage.setItem('99_last_login_id', currentLoginId);
      } catch (e) {
        console.error("Erro ao carregar perfil:", e);
      } finally {
        setIsLoaded(true);
      }
    };

    loadProfile();
  }, [currentLoginId]);

  // Handle blob URL revocation
  useEffect(() => {
    const currentVideo = profile.verificationVideo;
    return () => {
      if (currentVideo && currentVideo.startsWith('blob:')) {
        URL.revokeObjectURL(currentVideo);
      }
    };
  }, [profile.verificationVideo]);

  const isFirstRender = useRef(true);
  
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    if (!isLoaded || !currentLoginId) return;

    const persistProfile = async () => {
      try {
        // Save the entire profile object to IndexedDB
        // We exclude verificationVideo ONLY if it's a blob URL
        const dataToPersist = { ...profile };
        if (dataToPersist.verificationVideo?.startsWith('blob:')) {
          delete dataToPersist.verificationVideo;
        }
        await saveProfileToDB(currentLoginId, dataToPersist);
        console.log("Profile persisted to IndexedDB for:", currentLoginId);
      } catch (e) {
        console.error("Falha ao persistir perfil:", e);
      }
    };
    persistProfile();
  }, [profile, currentLoginId, isLoaded]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 7000);
    return () => clearTimeout(timer);
  }, []);

  const handleConnect = () => {
    if (isVerifiedInSession) {
      startSearching();
    } else {
      setCurrentPage('facial_intro');
    }
  };

  const handleRejectRide = () => {
    setProfile(prev => ({
      ...prev,
      acceptanceRate: Math.max(0, prev.acceptanceRate - 2)
    }));
  };

  const handleCancelRide = () => {
    setProfile(prev => ({
      ...prev,
      completionRate: Math.max(0, prev.completionRate - 5)
    }));
  };

  const startSearching = () => {
    setIsSearching(true);
    setCurrentPage('dashboard');
    setIsVerifiedInSession(true);
  };

  const saveProfile = async (newProfile: UserProfile) => {
    setProfile(newProfile);
    setIsSidebarOpen(false);
    // Removido setCurrentPage('dashboard') para permanecer na página de edição conforme solicitado
  };

  const activeVehicle = profile.vehicles.find(v => v.id === profile.activeVehicleId) || INITIAL_VEHICLE;
  
  const legacyCompatibleProfile = {
    ...profile,
    vehiclePlate: activeVehicle.plate,
    vehicleDesc: activeVehicle.description,
    vehicleColor: activeVehicle.color,
    category: activeVehicle.category,
    vehiclePhoto: activeVehicle.photo
  };

  const getStatusBarColor = () => {
    switch (currentPage) {
      case 'conta99':
        return isSkeletonActive ? 'bg-white' : 'bg-[#FFD100]';
      case 'status_test':
        return 'bg-[#F1F7FB]';
      case 'dashboard':
      case 'navigation':
      case 'welcome':
      case 'phone_entry':
      case 'password_entry':
      case 'forgot_password':
        return 'bg-transparent';
      case 'edit':
        return 'bg-[#F3F4F6]';
      case 'public_profile':
        return 'bg-[#F3F4F6]';
      case 'preferences':
        return 'bg-[#212121]';
      case 'campaigns':
        return 'bg-[#F5F6F8]';
      case 'referral':
        return isSkeletonActive ? 'bg-white' : 'bg-[#FFF9E6]';
      case 'pix_transfer':
        return 'bg-[#F5F5F5]';
      case 'vehicle_loading':
        return 'bg-[#F7F8FA]';
      case 'vehicle':
        return 'bg-[#F3F4F6]';
      case 'facial_intro':
      case 'facial_scan':
      case 'profile':
        return 'bg-white';
      default:
        return 'bg-white';
    }
  };

  if (showSplash) {
    return <Splash />;
  }

  const isMapPage = ['dashboard', 'navigation'].includes(currentPage);
  const isFullPage = ['welcome', 'phone_entry', 'password_entry', 'forgot_password'].includes(currentPage);

  return (
    <div className={`h-screen w-screen overflow-hidden ${currentPage === 'conta99' ? 'bg-[#FFD100]' : 'bg-black'} flex flex-col relative overscroll-none touch-none`}>
      {/* Faixa superior que acompanha a cor da página */}
      <div className={`absolute top-0 left-0 right-0 h-[env(safe-area-inset-top)] w-full ${getStatusBarColor()} z-[9999]`} />
      
      <div className="flex-1 relative overflow-hidden bg-white">
        {!['welcome', 'phone_entry', 'password_entry', 'forgot_password'].includes(currentPage) && (
          <div className={`absolute inset-0 z-10 ${currentPage !== 'dashboard' ? 'hidden' : ''}`}>
            <MainDashboard 
              profile={legacyCompatibleProfile as any}
              isSearching={isSearching}
              currentPage={currentPage}
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
              onOpenProfile={() => setCurrentPage('profile')}
              onOpenVehicle={() => setCurrentPage('vehicle_loading')}
              onOpenEdit={() => setCurrentPage('edit')}
              onConnect={handleConnect}
              onOpenPreferences={() => setCurrentPage('preferences')}
              onOpenCampaigns={() => setCurrentPage('campaigns')}
              onOpenReferral={() => setCurrentPage('referral')}
              onOpenSaque={() => setCurrentPage('conta99')}
              onRejectRide={handleRejectRide}
              onAcceptRide={(ride) => {
                setAcceptedRide(ride);
                setCurrentPage('navigation');
                setIsSearching(false);
              }}
            />
          </div>
        )}

        {/* Facial Scan Page - Rendered always in background for pre-loading video */}
        {isLoaded && (
          <div 
            className={`absolute inset-0 z-[2500] bg-white ${
              ['facial_intro', 'facial_scan'].includes(currentPage) 
                ? 'opacity-100 pointer-events-auto visible' 
                : 'opacity-0 pointer-events-none invisible'
            }`}
          >
            <FacialScanPage 
              profilePhoto={profile.photo}
              photoTransform={profile.photoTransform}
              verificationVideo={profile.verificationVideo}
              videoTransform={profile.videoTransform}
              onClose={() => setCurrentPage('dashboard')}
              onComplete={startSearching}
              isActive={currentPage === 'facial_scan'}
            />
            
            {/* Facial Recognition Intro Overlay */}
            {currentPage === 'facial_intro' && (
              <div className="absolute inset-0 z-[2501]">
                <FacialRecognitionPage 
                  onClose={() => setCurrentPage('dashboard')}
                  onVerify={() => setCurrentPage('facial_scan')}
                />
              </div>
            )}
          </div>
        )}

        <div className="relative w-full h-full">
          {currentPage === 'welcome' && (
            <div 
              key="page-welcome"
              className="absolute inset-0 z-[50]"
            >
              <WelcomePage 
                onLogin={() => setCurrentPage('phone_entry')}
                onCreateAccount={() => setCurrentPage('phone_entry')}
              />
            </div>
          )}

          {currentPage === 'phone_entry' && (
            <div 
              key="page-phone-entry"
              className="absolute inset-0 z-[60]"
            >
              <PhoneEntryPage 
                onBack={() => setCurrentPage('welcome')}
                onNext={(phone) => {
                  if (!currentLoginId) {
                    setCurrentLoginId(phone);
                  }
                  setCurrentPage('password_entry');
                }}
                onRecoverProfile={() => setCurrentPage('edit')}
              />
            </div>
          )}

          {currentPage === 'password_entry' && (
            <div 
              key="page-password-entry"
              className="absolute inset-0 z-[70]"
            >
              <PasswordEntryPage 
                onBack={() => setCurrentPage('phone_entry')}
                onNext={() => setCurrentPage('dashboard')}
                onForgotPassword={() => setCurrentPage('forgot_password')}
              />
            </div>
          )}

          {currentPage === 'forgot_password' && (
            <div 
              key="page-forgot-password"
              className="absolute inset-0 z-[80]"
            >
              <ForgotPasswordPage 
                onBack={() => setCurrentPage('password_entry')}
                onUpdate={() => setCurrentPage('dashboard')}
              />
            </div>
          )}

          {currentPage === 'profile' && (
            <div 
              key="page-profile" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper type="profile" skip={visitedPages['profile']}>
                <ProfilePage 
                  profile={legacyCompatibleProfile as any}
                  onClose={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(true);
                  }}
                  onOpenPublicProfile={() => setCurrentPage('public_profile')}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'public_profile' && (
            <div 
              key="page-public-profile" 
              className="absolute inset-0 z-[2100]"
            >
              <PublicProfile 
                profile={legacyCompatibleProfile as any}
                onClose={() => setCurrentPage('profile')}
              />
            </div>
          )}

          {currentPage === 'vehicle_loading' && (
            <div 
              key="page-vehicle-loading" 
              className="absolute inset-0 z-[2000]"
            >
              <VehicleLoadingPage 
                onComplete={() => setCurrentPage('vehicle')}
                onBack={() => {
                  setCurrentPage('dashboard');
                  setIsSidebarOpen(true);
                }}
              />
            </div>
          )}

          {currentPage === 'vehicle' && (
            <div 
              key="page-vehicle" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper type="vehicle" skip={visitedPages['vehicle']}>
                <VehiclePage 
                  profile={profile}
                  onSetActive={(id) => setProfile(prev => ({ ...prev, activeVehicleId: id }))}
                  onClose={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(true);
                  }}
                  onAdd={() => setCurrentPage('edit')}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'edit' && (
            <div 
              key="page-edit-profile" 
              className="absolute inset-0 z-[2000] overflow-hidden bg-[#F3F4F6]"
            >
              <EditProfilePage 
                profile={profile}
                currentLoginId={currentLoginId}
                onSave={saveProfile}
                onSessionSwitch={(id) => setCurrentLoginId(id)}
                onClose={() => {
                  setCurrentPage('dashboard');
                  setIsSidebarOpen(true);
                }}
              />
            </div>
          )}

          {currentPage === 'preferences' && (
            <div 
              key="page-preferences" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper type="preferences" skip={visitedPages['preferences']}>
                <PreferencesPage 
                  onBack={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(false);
                  }}
                  onOpenStatusTest={() => setCurrentPage('status_test')}
                  onDisconnect={() => {
                    setIsSearching(false);
                    setCurrentPage('dashboard');
                  }}
                  currentRideType={profile.rideType}
                  onRideTypeChange={(type) => setProfile(prev => ({ ...prev, rideType: type as any }))}
                  isOnline={isSearching}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'status_test' && (
            <div 
              key="page-status-test" 
              className="absolute inset-0 z-[2100]"
            >
              <StatusTestPage 
                onClose={() => setCurrentPage('preferences')}
              />
            </div>
          )}

          {currentPage === 'campaigns' && (
            <div 
              key="page-campaigns" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper type="campaigns" skip={visitedPages['campaigns']}>
                <CampaignsPage 
                  onClose={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(true);
                  }}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'conta99' && (
            <div 
              key="page-conta99" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper 
                type="conta99" 
                skip={visitedPages['conta99']}
                onLoadingChange={setIsSkeletonActive}
              >
                <Conta99Page 
                  onClose={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(true);
                  }}
                  onOpenPixTransfer={() => setCurrentPage('pix_transfer')}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'pix_transfer' && (
            <div 
              key="page-pix-transfer" 
              className="absolute inset-0 z-[2100]"
            >
              <PixTransferPage 
                onClose={() => setCurrentPage('conta99')}
              />
            </div>
          )}

          {currentPage === 'referral' && (
            <div 
              key="page-referral" 
              className="absolute inset-0 z-[2000]"
            >
              <SkeletonWrapper 
                type="generic" 
                skip={visitedPages['referral']}
                onLoadingChange={setIsSkeletonActive}
              >
                <ReferralPage 
                  city={profile.city}
                  onBack={() => {
                    setCurrentPage('dashboard');
                    setIsSidebarOpen(true);
                  }}
                />
              </SkeletonWrapper>
            </div>
          )}

          {currentPage === 'navigation' && acceptedRide && (
            <div 
              key="page-navigation" 
              className="absolute top-0 left-0 w-full h-full z-[3000]"
            >
              <NavigationPage 
                rideData={acceptedRide}
                profile={profile}
                onCancelRide={handleCancelRide}
                onClose={(keepSearching) => {
                  setCurrentPage('dashboard');
                  setAcceptedRide(null);
                  if (keepSearching !== undefined) {
                    setIsSearching(keepSearching);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
// Final sync check

