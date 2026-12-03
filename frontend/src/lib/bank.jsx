// Loads the question bank from the API once per session and caches it in
// localStorage so the app still opens if the server is asleep or offline.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const CACHE_KEY = 'techilingo:bank:v1';
const BankContext = createContext(null);

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
}

export function BankProvider({ children }) {
  const [bank, setBank] = useState(readCache);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.questions();
      setBank(data);
      setError(null);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        /* ignore */
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <BankContext.Provider value={{ bank, error, refresh }}>{children}</BankContext.Provider>;
}

export function useBank() {
  return useContext(BankContext);
}
