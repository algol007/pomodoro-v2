import React, { createContext, useContext, useState, useEffect } from 'react';
import { Theme } from '@/types/pomodoro';
import { THEMES } from '@/constants/themes';
import { supabase } from '@/lib/supabase';

interface ThemeContextType {
  theme: Theme;
  setTheme: (themeName: string) => Promise<void>;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES.ocean);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserTheme();
  }, []);

  const loadUserTheme = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('user_settings')
          .select('theme')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data && !error) {
          setCurrentTheme(THEMES[data.theme] || THEMES.ocean);
        }
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setTheme = async (themeName: string) => {
    const newTheme = THEMES[themeName];
    if (!newTheme) return;

    setCurrentTheme(newTheme);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('user_settings').upsert(
          {
            user_id: user.id,
            theme: themeName,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'user_id',
          },
        );

        if (error) {
          console.error('Error saving theme:', error);
        }
      }
    } catch (error) {
      console.error('Error updating theme:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, setTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
