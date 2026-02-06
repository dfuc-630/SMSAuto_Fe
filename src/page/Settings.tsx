import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Clock,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useSettings } from "../contexts/SettingsContext";
import { toast } from "react-toastify";
import { settingTranslations } from "../config/setting_i18n";
interface DelayOption {
  value: number;
  label: string;
}

export default function Settings() {
  const {
    delayOptions,
    defaultDelay,
    updateDelayOptions,
    updateDefaultDelay,
    resetToDefaults,
  } = useSettings();
  const [localDelayOptions, setLocalDelayOptions] =
    useState<DelayOption[]>(delayOptions);
  const [localDefaultDelay, setLocalDefaultDelay] =
    useState<number>(defaultDelay);
  const [newDelayValue, setNewDelayValue] = useState<string>("");
  const [newDelayUnit, setNewDelayUnit] = useState<"seconds" | "minutes">(
    "minutes"
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });
  const t = settingTranslations[language];
  useEffect(() => {
    const handleLanguageChange = () => {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage === 'vi' || savedLanguage === 'en') {
        setLanguage(savedLanguage);
      }
    };

    window.addEventListener('storage', handleLanguageChange);
    window.addEventListener('languageChanged', handleLanguageChange);

    return () => {
      window.removeEventListener('storage', handleLanguageChange);
      window.removeEventListener('languageChanged', handleLanguageChange);
    };
  }, []);
  React.useEffect(() => {
    setLocalDelayOptions(delayOptions);
    setLocalDefaultDelay(defaultDelay);
  }, [delayOptions, defaultDelay]);

  React.useEffect(() => {
    const hasDelayOptionsChanged =
      JSON.stringify(localDelayOptions) !== JSON.stringify(delayOptions);
    const hasDefaultDelayChanged = localDefaultDelay !== defaultDelay;
    setHasChanges(hasDelayOptionsChanged || hasDefaultDelayChanged);
  }, [localDelayOptions, localDefaultDelay, delayOptions, defaultDelay]);

  const formatDelayLabel = (delayMs: number): string => {
    if (delayMs < 60000) {
      return `${delayMs / 1000} ${t.secondsUnit}`;
    }
    const minutes = delayMs / 60000;
    if (minutes < 60) {
      return `${minutes} ${t.minutesUnit}`;
    }
    const hours = minutes / 60;
    return `${hours} ${t.hoursUnit}`;
  };

  const addNewDelay = () => {
    const value = parseFloat(newDelayValue);
    if (!value || value <= 0) {
      toast.error(t.toastEnterValidValue);
      return;
    }

    const delayMs = newDelayUnit === "seconds" ? value * 1000 : value * 60000;

    // Check if delay already exists
    if (localDelayOptions.some((option) => option.value === delayMs)) {
      toast.error(t.toastTimeExists);
      return;
    }

    const newOption: DelayOption = {
      value: delayMs,
      label: formatDelayLabel(delayMs),
    };

    const updatedOptions = [...localDelayOptions, newOption].sort(
      (a, b) => a.value - b.value
    );
    setLocalDelayOptions(updatedOptions);
    setNewDelayValue("");
    toast.success(t.toastTimeAdded);
  };

  const removeDelay = (valueToRemove: number) => {
    if (localDelayOptions.length <= 1) {
      toast.error(t.toastMinOneOption);
      return;
    }

    const updatedOptions = localDelayOptions.filter(
      (option) => option.value !== valueToRemove
    );
    setLocalDelayOptions(updatedOptions);

    // If removed delay was the default, set new default to first option
    if (localDefaultDelay === valueToRemove) {
      setLocalDefaultDelay(updatedOptions[0].value);
    }

    toast.success(t.toastTimeDeleted);
  };

  const saveSettings = () => {
    updateDelayOptions(localDelayOptions);
    updateDefaultDelay(localDefaultDelay);
    toast.success(t.toastSettingsSaved);
  };

  const resetSettings = () => {
    if (confirm(t.confirmResetMessage)) {
      resetToDefaults();
      toast.success(t.toastDefaultRestored);
    }
  };

  const discardChanges = () => {
    setLocalDelayOptions(delayOptions);
    setLocalDefaultDelay(defaultDelay);
    toast.success(t.toastChangesDiscarded);
  };

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
            <SettingsIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {t.pageTitle}
            </h2>
            <p className="text-gray-600">
              {t.pageDescription}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delay Options Configuration */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t.timeConfigTitle}
            </h3>
          </div>

          {/* Add New Delay */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-3">
              {t.addNewTimeTitle}
            </h4>
            <div className="flex gap-3">
              <input
                type="number"
                value={newDelayValue}
                onChange={(e) => setNewDelayValue(e.target.value)}
                placeholder={t.enterNumber}
                min="1"
                step="0.5"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={newDelayUnit}
                onChange={(e) =>
                  setNewDelayUnit(e.target.value as "seconds" | "minutes")
                }
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="seconds">{t.seconds}</option>
                <option value="minutes">{t.minutes}</option>
              </select>
              <button
                onClick={addNewDelay}
                className="group px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform duration-200" />
              </button>
            </div>
          </div>

          {/* Current Delay Options */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">
              {t.currentOptionsTitle}
            </h4>
            {localDelayOptions.map((option) => (
              <div
                key={option.value}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                  localDefaultDelay === option.value
                    ? "bg-gradient-to-r from-green-50 to-green-100 border-green-200"
                    : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="defaultDelay"
                    checked={localDefaultDelay === option.value}
                    onChange={() => setLocalDefaultDelay(option.value)}
                    className="mr-3 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-medium text-gray-900">
                    {option.label}
                  </span>
                  {localDefaultDelay === option.value && (
                    <span className="ml-2 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                      {t.defaultLabel}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => removeDelay(option.value)}
                  disabled={localDelayOptions.length <= 1}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={t.deleteOption}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Settings Info & Actions */}
        <div className="space-y-6">
          {/* Current Settings Info */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <AlertCircle className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t.settingsInfoTitle}
              </h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">
                  {t.defaultTimeLabel}
                </h4>
                <p className="text-lg font-semibold text-gray-900">
                  {formatDelayLabel(localDefaultDelay)}
                </p>
              </div>

              <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">{t.optionsCountLabel}</h4>
                <p className="text-lg font-semibold text-gray-900">
                  {localDelayOptions.length} {t.optionsText}
                </p>
              </div>

              <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">{t.statusLabel}</h4>
                <div className="flex items-center">
                  {hasChanges ? (
                    <>
                      <AlertCircle className="h-4 w-4 text-yellow-500 mr-2" />
                      <span className="text-yellow-700 font-medium">
                        {t.unsavedChanges}
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-green-700 font-medium">{t.saved}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow duration-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t.actionsTitle}
            </h3>

            <div className="space-y-3">
              <button
                onClick={saveSettings}
                disabled={!hasChanges}
                className="group w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <Save className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform duration-200" />
                <span className="font-medium">{t.saveSettings}</span>
              </button>

              {hasChanges && (
                <button
                  onClick={discardChanges}
                  className="group w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <RotateCcw className="h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-200" />
                  <span className="font-medium">{t.discardChanges}</span>
                </button>
              )}

              <button
                onClick={resetSettings}
                className="group w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <RotateCcw className="h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-200" />
                <span className="font-medium">{t.resetToDefault}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="mt-6 bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center mr-3">
            <AlertCircle className="h-5 w-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t.usageInstructionsTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">
              {t.addNewTimeInstructions}
            </h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>{t.instructionEnterValue}</li>
              <li>{t.instructionSelectUnit}</li>
              <li>{t.instructionClickAdd}</li>
              <li>{t.instructionAutoSort}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-2">{t.manageSettingsInstructions}</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>{t.instructionSelectDefault}</li>
              <li>{t.instructionDeleteOption}</li>
              <li>{t.instructionMinOption}</li>
              <li>{t.instructionRememberSave}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};


