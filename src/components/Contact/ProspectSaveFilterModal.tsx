import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { contactTranslations } from "../../config/contact_i18n";

type ContactTranslation = (typeof contactTranslations)["vi"];

interface ProspectSaveFilterModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave: (payload: { name: string; description?: string }) => void;
	filters: {
		phone?: string;
		carrier?: string;
		floor?: string;
		building?: string;
		house_address?: string;
	};
	isSaving: boolean;
	t: ContactTranslation;
}

const ProspectSaveFilterModal = ({
	isOpen,
	onClose,
	onSave,
	filters,
	isSaving,
	t,
}: ProspectSaveFilterModalProps) => {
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
		if (!trimmedName || isSaving) {
			return;
		}

		onSave({
			name: trimmedName,
			description: description.trim() ? description.trim() : undefined,
		});
	};

	const filterEntries: Array<{ label: string; value?: string }> = [
		{ label: t.phoneNumber, value: filters.phone },
		{ label: t.houseAddressLabel, value: filters.house_address },
		{ label: t.floorLabel, value: filters.floor },
		{ label: t.buildingLabel, value: filters.building },
		{ label: t.carrier, value: filters.carrier },
	];

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
			<div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-gray-200 p-6">
					<div>
						<p className="text-xs uppercase tracking-wide text-gray-400">{t.saveFilterSubtitle}</p>
						<h3 className="text-lg font-semibold text-gray-900">{t.saveFilterTitle}</h3>
					</div>
					<button
						type="button"
						onClick={onClose}
						className="text-gray-400 transition-colors duration-200 hover:text-gray-600"
						aria-label="Close prospect filter save modal"
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-6 p-6">
					<div>
						<label htmlFor="prospect-filter-name" className="mb-2 block text-sm font-medium text-gray-700">
							{t.filterNameLabel}
						</label>
						<input
							id="prospect-filter-name"
							type="text"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder={t.filterNamePlaceholder}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<div>
						<label htmlFor="prospect-filter-description" className="mb-2 block text-sm font-medium text-gray-700">
							{t.filterDescriptionLabel}
						</label>
						<textarea
							id="prospect-filter-description"
							value={description}
							onChange={(event) => setDescription(event.target.value)}
							placeholder={t.filterDescriptionPlaceholder}
							rows={3}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<div>
						<p className="mb-3 text-sm font-medium text-gray-700">{t.filterSummaryTitle}</p>
						<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
							{filterEntries.map(({ label, value }) => (
								<div
									key={label}
									className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600"
								>
									<span className="block text-xs font-medium uppercase tracking-wide text-gray-400">
										{label}
									</span>
									<span className="mt-1 block text-gray-700">{value && value.length > 0 ? value : t.filterEmptyValue}</span>
								</div>
							))}
						</div>
					</div>

					<div className="flex items-center justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
						>
							{t.cancel}
						</button>
						<button
							type="submit"
							disabled={!name.trim() || isSaving}
							className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
						>
							{isSaving ? t.saving : t.saveFilterButton}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default ProspectSaveFilterModal;
