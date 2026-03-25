
import React, { useState, useEffect } from 'react';
import PageSkeleton from './PageSkeleton';

interface SkeletonWrapperProps {
  children: React.ReactNode;
  delay?: number;
  type?: 'profile' | 'vehicle' | 'edit' | 'preferences' | 'campaigns' | 'conta99' | 'generic';
  skip?: boolean;
  onLoadingChange?: (isLoading: boolean) => void;
}

const SkeletonWrapper: React.FC<SkeletonWrapperProps> = ({ children, delay = 600, type = 'generic', skip = false, onLoadingChange }) => {
  const [isLoading, setIsLoading] = useState(!skip);

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  useEffect(() => {
    if (skip) {
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, skip]);

  if (isLoading) {
    return <PageSkeleton type={type} />;
  }

  return <>{children}</>;
};

export default SkeletonWrapper;

