import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { createTheme, darkColors, lightColors } from '../theme';

const STORAGE_KEY = 'theme';

const ThemeContext = createContext({
    mode: 'light',
    isDark: false,
    theme: createTheme(lightColors),
    toggleTheme: () => {},
    setMode: () => {},
});

export const ThemeProvider = ({ children }) => {
    const [mode, setMode] = useState('light');

    useEffect(() => {
        let mounted = true;
        SecureStore.getItemAsync(STORAGE_KEY)
            .then((saved) => {
                if (mounted && (saved === 'dark' || saved === 'light')) {
                    setMode(saved);
                }
            })
            .catch(() => {});
        return () => {
            mounted = false;
        };
    }, []);

    const updateMode = (nextMode) => {
        setMode(nextMode);
        SecureStore.setItemAsync(STORAGE_KEY, nextMode).catch(() => {});
    };

    const toggleTheme = () => {
        updateMode(mode === 'dark' ? 'light' : 'dark');
    };

    const theme = useMemo(
        () => createTheme(mode === 'dark' ? darkColors : lightColors),
        [mode]
    );

    return (
        <ThemeContext.Provider
            value={{
                mode,
                isDark: mode === 'dark',
                theme,
                toggleTheme,
                setMode: updateMode,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
