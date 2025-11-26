import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';

/**
 * Custom hook to detect and track device orientation changes
 * @returns {string} 'portrait' or 'landscape'
 */
export const useOrientation = () => {
  const [orientation, setOrientation] = useState('portrait');

  useEffect(() => {
    // Get initial orientation
    const { width, height } = Dimensions.get('window');
    const isPortrait = height >= width;
    setOrientation(isPortrait ? 'portrait' : 'landscape');

    // Listen for dimension changes (orientation change)
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      const { width, height } = window;
      const isPortrait = height >= width;
      setOrientation(isPortrait ? 'portrait' : 'landscape');
    });

    // Cleanup subscription on unmount
    return () => {
      subscription?.remove();
    };
  }, []);

  return orientation;
};
