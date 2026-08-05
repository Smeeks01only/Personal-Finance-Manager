import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

export const CurrencyContext = createContext();

const EXCHANGE_RATES = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 150.5,
    CAD: 1.36,
    AUD: 1.53,
};

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrency] = useState('USD');

    const fetchUserCurrency = async () => {
        try {
            const res = await api.get('users/profile/');
            if (res.data && res.data.currency) {
                setCurrency(res.data.currency);
            }
        } catch (err) {
            console.log('Failed to fetch user currency', err);
        }
    };

    useEffect(() => {
        fetchUserCurrency();
    }, []);

    // Format an amount (stored in base USD) to the user's selected currency
    const formatCurrency = (baseAmount) => {
        const rate = EXCHANGE_RATES[currency] || 1.0;
        const converted = (baseAmount || 0) * rate;
        
        // JPY doesn't typically show decimals
        const fractionDigits = currency === 'JPY' ? 0 : 2;

        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        }).format(converted);
    };

    // Convert an input amount (in user's selected currency) back to base USD for saving
    const convertToBase = (inputAmount) => {
        const rate = EXCHANGE_RATES[currency] || 1.0;
        return parseFloat(inputAmount) / rate;
    };

    // Convert a base USD amount to the user's selected currency (useful for pre-filling edit forms)
    const convertFromBase = (baseAmount) => {
        const rate = EXCHANGE_RATES[currency] || 1.0;
        return parseFloat(baseAmount) * rate;
    };

    return (
        <CurrencyContext.Provider value={{
            currency,
            setCurrency,
            updateCurrency: fetchUserCurrency,
            formatCurrency,
            convertToBase,
            convertFromBase,
        }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => useContext(CurrencyContext);
