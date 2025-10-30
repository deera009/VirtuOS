import { OSContext } from '@/components/virtuos/OSProvider';
import { useContext } from 'react';

export const useVirtuOS = () => {
  const context = useContext(OSContext);
  if (!context) {
    throw new Error('useVirtuOS must be used within an OSProvider');
  }
  return context;
};
