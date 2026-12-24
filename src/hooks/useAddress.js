import { useState, useEffect, useCallback } from 'react';
import { getAddress, setAddress } from '../utils/storage';

export function useAddress() {
  const [address, setAddressState] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setAddressState(getAddress());
    setIsLoaded(true);
  }, []);

  const updateAddress = useCallback((newAddress) => {
    setAddress(newAddress);
    setAddressState(newAddress);
  }, []);

  return { address, isLoaded, updateAddress };
}
