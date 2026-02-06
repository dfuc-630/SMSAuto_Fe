import React, { createContext, useContext, useState, useEffect } from "react";

interface DelayOption {
  value: number;
  label: string;
}

interface SettingsContextType {
  delayOptions: DelayOption[];
  defaultDelay: number;
  updateDelayOptions: (options: DelayOption[]) => void;
  updateDefaultDelay: (delay: number) => void;
  resetToDefaults: () => void;
}

const defaultDelayOptions: DelayOption[] = [
  { value: 10000, label: "10 giây" },
  { value: 30000, label: "30 giây" },
  { value: 60000, label: "1 phút" },
  { value: 120000, label: "2 phút" },
  { value: 180000, label: "3 phút" },
  { value: 300000, label: "5 phút" },
  { value: 600000, label: "10 phút" },
];

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [delayOptions, setDelayOptions] =
    useState<DelayOption[]>(defaultDelayOptions);
  const [defaultDelay, setDefaultDelay] = useState<number>(60000);

  useEffect(() => {
    // Load settings from localStorage
    const savedDelayOptions = localStorage.getItem("smsauto_delay_options");
    const savedDefaultDelay = localStorage.getItem("smsauto_default_delay");

    if (savedDelayOptions) {
      try {
        setDelayOptions(JSON.parse(savedDelayOptions));
      } catch (error) {}
    }

    if (savedDefaultDelay) {
      setDefaultDelay(parseInt(savedDefaultDelay));
    }
  }, []);

  const updateDelayOptions = (options: DelayOption[]) => {
    setDelayOptions(options);
    localStorage.setItem("smsauto_delay_options", JSON.stringify(options));
  };

  const updateDefaultDelay = (delay: number) => {
    setDefaultDelay(delay);
    localStorage.setItem("smsauto_default_delay", delay.toString());
  };

  const resetToDefaults = () => {
    setDelayOptions(defaultDelayOptions);
    setDefaultDelay(60000);
    localStorage.removeItem("smsauto_delay_options");
    localStorage.removeItem("smsauto_default_delay");
  };

  return (
    <SettingsContext.Provider
      value={{
        delayOptions,
        defaultDelay,
        updateDelayOptions,
        updateDefaultDelay,
        resetToDefaults,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
