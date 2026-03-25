
import React from 'react';
import Skeleton from './Skeleton';

interface PageSkeletonProps {
  type?: 'profile' | 'vehicle' | 'edit' | 'preferences' | 'campaigns' | 'conta99' | 'generic';
}

const PageSkeleton: React.FC<PageSkeletonProps> = ({ type = 'generic' }) => {
  const renderContent = () => {
    switch (type) {
      case 'profile':
        return (
          <div className="flex-1 flex flex-col items-center p-6 space-y-8">
            <Skeleton width={96} height={96} circle />
            <Skeleton width="60%" height={28} />
            <Skeleton width={120} height={32} className="rounded-full" />
            <div className="w-full flex justify-center space-x-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex flex-col items-center space-y-2">
                  <Skeleton width={40} height={24} />
                  <Skeleton width={60} height={12} />
                </div>
              ))}
            </div>
            <div className="w-full space-y-4">
              <Skeleton width="40%" height={20} />
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} width="100%" height={8} className="rounded-full" />)}
              </div>
            </div>
          </div>
        );
      case 'vehicle':
        return (
          <div className="flex-1 p-4 space-y-4 bg-white">
            {[1, 2].map(i => (
              <div key={i} className="bg-white rounded-[24px] p-5 space-y-4 shadow-sm border border-gray-100">
                <div className="flex justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton width={40} height={12} className="bg-gray-100" />
                    <Skeleton width="60%" height={24} className="bg-gray-100" />
                    <Skeleton width="40%" height={12} className="bg-gray-100" />
                  </div>
                  <Skeleton width={80} height={50} className="rounded-lg bg-gray-100" />
                </div>
                <Skeleton width="100%" height={40} className="rounded-xl bg-gray-100" />
              </div>
            ))}
          </div>
        );
      case 'edit':
        return (
          <div className="flex-1 p-6 space-y-8">
            <div className="space-y-4">
              <Skeleton width="30%" height={12} />
              <Skeleton width="100%" height={80} className="rounded-2xl" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton width={96} height={96} className="rounded-2xl" />
              <Skeleton width={96} height={96} className="rounded-2xl" />
            </div>
            <div className="space-y-4">
              <Skeleton width="100%" height={50} className="rounded-xl" />
              <Skeleton width="100%" height={50} className="rounded-xl" />
            </div>
          </div>
        );
      case 'preferences':
        return (
          <div className="flex-1 p-6 space-y-10">
            {[1, 2].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton width="50%" height={24} />
                <div className="bg-white rounded-[16px] overflow-hidden border border-gray-100">
                  <div className="p-5 border-b border-gray-50 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                      <Skeleton width={24} height={24} circle />
                      <Skeleton width={120} height={18} />
                    </div>
                    <Skeleton width={16} height={16} />
                  </div>
                  <div className="p-5 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                      <Skeleton width={24} height={24} circle />
                      <Skeleton width={120} height={18} />
                    </div>
                    <Skeleton width={16} height={16} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'campaigns':
        return (
          <div className="flex-1 flex flex-col">
            <div className="flex border-b border-gray-100">
              {[1, 2, 3].map(i => <div key={i} className="flex-1 p-4 flex justify-center"><Skeleton width="60%" height={20} /></div>)}
            </div>
            <div className="p-4 space-y-6">
              <div className="bg-white rounded-[24px] p-6 space-y-8 shadow-sm">
                <div className="flex justify-between">
                  <Skeleton width="50%" height={24} />
                  <Skeleton width={36} height={36} circle />
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <Skeleton width={60} height={12} />
                  <Skeleton width={120} height={40} />
                </div>
                <Skeleton width="100%" height={6} className="rounded-full" />
              </div>
              <Skeleton width="100%" height={80} className="rounded-[24px]" />
            </div>
          </div>
        );
      case 'conta99':
        return (
          <div className="flex-1 flex flex-col bg-[#F3F4F6]">
            <div className="p-4 space-y-4">
              <div className="bg-white rounded-[22px] p-6 space-y-4">
                <Skeleton width="40%" height={14} />
                <Skeleton width="30%" height={32} />
                <div className="bg-gray-800 h-12 rounded-b-[22px] -mx-6 -mb-6" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex flex-col items-center space-y-2">
                    <Skeleton width={40} height={40} circle />
                    <Skeleton width="80%" height={10} />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-white rounded-t-[30px] p-6 space-y-6">
              <Skeleton width="40%" height={20} />
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map(i => <Skeleton key={i} width="100%" height={60} className="rounded-lg" />)}
              </div>
              <Skeleton width="100%" height={60} className="rounded-xl" />
            </div>
          </div>
        );
      default:
        return (
          <div className="flex-1 p-6 space-y-8 overflow-hidden">
            <div className="space-y-8 mt-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton width="30%" height={16} />
                  <Skeleton width="100%" height={12} />
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-full w-full bg-[#F3F4F6] flex flex-col overflow-hidden">
      {/* Header Placeholder */}
      <header className="flex items-center px-4 py-4 bg-white border-gray-100 shrink-0">
        <Skeleton width={24} height={24} circle />
        <Skeleton width={100} height={20} className="ml-4" />
      </header>
      {renderContent()}
    </div>
  );
};

export default PageSkeleton;
