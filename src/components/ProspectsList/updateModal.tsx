import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { ProspectsListTranslation } from "../../config/prospectlist_i18n";

export interface ProspectListUpdateForm {
	id: string;
	name: string;
	description?: string;
}

interface ProspectListUpdateModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (payload: ProspectListUpdateForm) => void;
	initialData: ProspectListUpdateForm | null;
	isSubmitting: boolean;
	t: ProspectsListTranslation;
}

const ProspectListUpdateModal = ({
	isOpen,
	onClose,
	onSubmit,
	initialData,
	isSubmitting,
	t,
}: ProspectListUpdateModalProps) => {
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");

	useEffect(() => {
		if (isOpen && initialData) {
			setName(initialData.name ?? "");
			setDescription(initialData.description ?? "");
		}
	}, [isOpen, initialData]);

	if (!isOpen || !initialData) {
		return null;
	}

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const trimmedName = name.trim();
		const trimmedDescription = description.trim();

		if (!trimmedName || isSubmitting) {
			return;
		}

		onSubmit({
			id: initialData.id,
			name: trimmedName,
			description: trimmedDescription ? trimmedDescription : undefined,
		});
	};

	const canSubmit = Boolean(name.trim()) && !isSubmitting;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
			<div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-gray-200 p-6">
					<div>
						<p className="text-xs uppercase tracking-wide text-gray-400">
							{t.updateSubtitle.replace("{id}", initialData.id)}
						</p>
						<h3 className="text-lg font-semibold text-gray-900">{t.updateTitle}</h3>
					</div>
					<button
						type="button"
						onClick={onClose}
						className="text-gray-400 transition-colors duration-200 hover:text-gray-600"
						aria-label="Close prospect update modal"
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 p-6">
					<div>
						<label htmlFor="prospect-update-name" className="mb-2 block text-sm font-medium text-gray-700">
							{t.nameLabel}
						</label>
						<input
							id="prospect-update-name"
							type="text"
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder={t.namePlaceholder}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<div>
						<label htmlFor="prospect-update-description" className="mb-2 block text-sm font-medium text-gray-700">
							{t.descriptionLabel}
						</label>
						<textarea
							id="prospect-update-description"
							value={description}
							onChange={(event) => setDescription(event.target.value)}
							placeholder={t.descriptionPlaceholder}
							rows={4}
							className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
						<p className="mt-1 text-xs text-gray-400">{t.descriptionHelper}</p>
					</div>

					<div className="flex items-center justify-end gap-3 pt-4">
						<button
							type="button"
							onClick={onClose}
							className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
						>
							{t.cancel}
						</button>
						<button
							type="submit"
							disabled={!canSubmit}
							className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
						>
							{isSubmitting ? `${t.saving}...` : t.saveChanges}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default ProspectListUpdateModal;
