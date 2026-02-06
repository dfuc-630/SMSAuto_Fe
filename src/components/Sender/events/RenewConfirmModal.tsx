import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { Sender } from '../../../types';
import { getSenderText } from '../../../config/sender_i18n';

interface RenewConfirmModalProps {
  sender: Sender | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: string, data: Partial<Sender>) => void;
  isLoading?: boolean;
}

export default function RenewConfirmModal({
  sender,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false
}: RenewConfirmModalProps) {
  // Language state management
  const [language, setLanguage] = useState<'vi' | 'en'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'vi' || savedLanguage === 'en') ? savedLanguage : 'vi';
  });

  // Get translations for current language
  const t = getSenderText(language);

  // Listen for language changes from other components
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

  const [formData, setFormData] = useState({
    switchboard: '',
    switchboard_message: '',
    promotion_add_external_sms: 0,
    promotion_add_internal_sms: 0,
    promotion_duration: 0,
    auto_renew: true
  });

  // Initialize form data when sender changes
  useEffect(() => {
    if (sender) {
      setFormData({
        switchboard: sender.switchboard || '',
        switchboard_message: sender.switchboard_message || '',
        promotion_add_external_sms: sender.promotion_add_external_sms || 0,
        promotion_add_internal_sms: sender.promotion_add_internal_sms || 0,
        promotion_duration: sender.promotion_duration || 0,
        auto_renew: true
      });
    }
  }, [sender]);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sender) {
      onConfirm(sender.id, formData);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  if (!isOpen || !sender) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-6 w-6 text-white" />
              <h3 className="text-lg font-semibold text-white">
                {t.renewModal.title}
              </h3>
            </div>
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-1 transition-colors disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>{t.renewModal.phoneNumber}</strong> {sender.phone_number}
            </p>
            <p className="text-sm text-blue-700 mt-1">
              {t.renewModal.instruction}
            </p>
          </div>

          {/* Switchboard */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.renewModal.switchboard}
            </label>
            <input
              type="text"
              value={formData.switchboard}
              onChange={(e) => handleInputChange('switchboard', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t.renewModal.switchboardPlaceholder}
              disabled={isLoading}
            />
          </div>

          {/* Switchboard Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.renewModal.switchboardMessage}
            </label>
            <textarea
              value={formData.switchboard_message}
              onChange={(e) => handleInputChange('switchboard_message', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder={t.renewModal.switchboardMessagePlaceholder}
              disabled={isLoading}
            />
          </div>

          {/* Promotion Add External SMS */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.renewModal.externalSmsAdd}
            </label>
            <input
              type="number"
              min="0"
              value={formData.promotion_add_external_sms}
              onChange={(e) => handleInputChange('promotion_add_external_sms', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          {/* Promotion Add Internal SMS */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.renewModal.internalSmsAdd}
            </label>
            <input
              type="number"
              min="0"
              value={formData.promotion_add_internal_sms}
              onChange={(e) => handleInputChange('promotion_add_internal_sms', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          {/* Promotion Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.renewModal.promotionDuration}
            </label>
            <input
              type="number"
              min="0"
              value={formData.promotion_duration}
              onChange={(e) => handleInputChange('promotion_duration', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
              disabled={isLoading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.renewModal.cancel}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isLoading ? t.renewModal.saving : t.renewModal.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}