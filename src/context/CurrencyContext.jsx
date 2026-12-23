import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CurrencyContext = createContext();

export const CURRENCY_RATES = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.0116, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.0108, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.0091, label: 'GBP (£)' }
};

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem('subsplit_currency');
        if (stored && CURRENCY_RATES[stored]) {
          return stored;
        }
      }
    } catch {
      // safe fallback
    }
    return 'INR';
  });

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'subsplit_currency' && e.newValue && CURRENCY_RATES[e.newValue]) {
        setCurrencyState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setCurrency = (newCurr) => {
    if (!CURRENCY_RATES[newCurr]) return;
    setCurrencyState(newCurr);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('subsplit_currency', newCurr);
      }
    } catch {
      // safe fallback
    }
  };

  const formatAmount = useCallback((amountInInr, round = true) => {
    if (amountInInr == null || isNaN(amountInInr)) return '0';
    const config = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
    const converted = amountInInr * config.rate;
    if (currency === 'INR') {
      return `${config.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
    }
    const val = round ? Math.round(converted) : converted.toFixed(2);
    return `${config.symbol}${val}`;
  }, [currency]);

  const formatNumber = useCallback((amountInInr) => {
    if (amountInInr == null || isNaN(amountInInr)) return 0;
    const config = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
    return currency === 'INR' ? Math.round(amountInInr) : parseFloat((amountInInr * config.rate).toFixed(2));
  }, [currency]);

  const symbol = CURRENCY_RATES[currency]?.symbol || '₹';

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount, formatNumber, symbol, CURRENCY_RATES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    return {
      currency: 'INR',
      setCurrency: () => {},
      formatAmount: (amt) => `₹${Math.round(amt || 0).toLocaleString('en-IN')}`,
      formatNumber: (amt) => Math.round(amt || 0),
      symbol: '₹',
      CURRENCY_RATES
    };
  }
  return ctx;
}
