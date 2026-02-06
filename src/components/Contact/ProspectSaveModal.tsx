import { useEffect, useState } from "react";
import { X, User, Phone, MinusCircle } from "lucide-react";
import type { Customer } from "../../types";
import type { ContactTranslation } from "../../config/contact_i18n";
import { formatPhoneNumber } from "../../utils/library";

interface ProspectSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: { name: string; description?: string }) => void;
  selectedCustomers: Customer[];
  selectedCount: number;
  isSaving: boolean;
  onRemoveCustomer: (customerId: string) => void;
  t: ContactTranslation;
}

const ProspectSaveModal = ({
  isOpen,
  onClose,
  onSave,
  selectedCustomers,
  selectedCount,
  isSaving,
  onRemoveCustomer,
  t,
}: ProspectSaveModalProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || selectedCount === 0 || isSaving) {
      return;
    }

    onSave({
      name: trimmedName,
      description: trimmedDescription ? trimmedDescription : undefined,
    });
  };

  const selectedCountLabel = t.selectedContactsCount.replace("{count}", String(selectedCount));
  const canSave = name.trim().length > 0 && selectedCount > 0 && !isSaving;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900">{t.prospectSaveTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 transition-colors duration-200 hover:text-gray-600"
            aria-label="Close prospect save modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="prospect-name">
                {t.prospectListName}
              </label>
              <input
                id="prospect-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t.enterProspectListName}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="prospect-description">
                {t.prospectListDescription}
              </label>
              <textarea
                id="prospect-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t.enterProspectListDescription}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{t.selectedContactsTitle}</span>
                <span className="text-xs italic text-gray-500">{selectedCountLabel}</span>
              </div>
              <div className="mt-3 max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50">
                {selectedCustomers.length === 0 ? (
                  <div className="p-6 text-sm text-gray-500">{t.noSelectedContacts}</div>
                ) : (
                  selectedCustomers.map((customer) => {
                    const locationParts = [customer.building, customer.floor, customer.house_address]
                      .filter(Boolean)
                      .join(" · ");
                    const carrierLabel = customer.carrier || t.unknownCarrier;
                    const removeLabel = t.removeContactFromSelection.replace("{name}", customer.name);

                    return (
                      <div
                        key={customer.id}
                        className="flex items-start justify-between border-b border-gray-200 px-4 py-3 last:border-b-0"
                      >
                        <div className="pr-4">
                          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-900">
                            <User className="h-4 w-4 text-blue-500" />
                            <span>{customer.name}</span>
                          </div>
                          <div className="mt-1 text-xs text-gray-500">ID: {customer.id}</div>
                          {locationParts && (
                            <div className="mt-1 text-xs text-gray-500">{locationParts}</div>
                          )}
                        </div>
                        <div className="flex flex-col items-end text-sm text-gray-700">
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-green-500" />
                            <span className="font-mono">{formatPhoneNumber(customer.phone_number)}</span>
                            <button
                              type="button"
                              onClick={() => onRemoveCustomer(customer.id)}
                              disabled={isSaving}
                              title={removeLabel}
                              aria-label={removeLabel}
                              className="rounded-full p-1 text-red-500 transition-colors duration-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:text-red-300"
                            >
                              <MinusCircle className="h-4 w-4" />
                            </button>
                          </div>
                          <span className="mt-2 inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-blue-700">
                            {carrierLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex space-x-3 border-t border-gray-200 p-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-100"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              {isSaving ? `${t.save}...` : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProspectSaveModal;
