import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Loader2, Search, Users, X, GitMerge } from "lucide-react";

import { useProspectList } from "../../hooks/useProspectList";
import type { ProspectListItem, ProspectListSearchParams } from "../../types";
import { prospectslistTranslations, type ProspectsListTranslation } from "../../config/prospectlist_i18n";

interface ProspectModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSelect: (prospect: ProspectListItem) => void;
	onMerge?: (mergeListIds: string[]) => void;
	selectedProspectId?: string | null;
	excludeId?: string | null;
	language: "vi" | "en";
}

const PAGE_SIZE = 10;

const ProspectModal = ({ isOpen, onClose, onSelect, onMerge, selectedProspectId, excludeId, language }: ProspectModalProps) => {
	const t: ProspectsListTranslation = useMemo(
		() => prospectslistTranslations[language] ?? prospectslistTranslations.vi,
		[language],
	);
	const [searchTerm, setSearchTerm] = useState("");
	const [page, setPage] = useState(1);
	const [selectedMergeIds, setSelectedMergeIds] = useState<string[]>([]);

	useEffect(() => {
		if (isOpen) {
			setSearchTerm("");
			setPage(1);
			setSelectedMergeIds([]);
		}
	}, [isOpen]);

	const listParams: ProspectListSearchParams = useMemo(
		() => ({
			page,
			page_size: PAGE_SIZE,
			name: searchTerm.trim() ? searchTerm.trim() : undefined,
		}),
		[page, searchTerm],
	);

	const { data, isLoading, isFetching, error } = useProspectList(listParams);

	const lists = data?.results ?? [];
	const total = data?.total ?? 0;
	const filteredLists = lists.filter((l) => (excludeId ? String(l.id) !== String(excludeId) : true));
	const filteredTotal = total - (lists.some((l) => String(l.id) === String(excludeId)) ? 1 : 0);
	const pageSize = data?.page_size ?? listParams.page_size ?? PAGE_SIZE;
	const totalPages = pageSize > 0 ? Math.max(1, Math.ceil((filteredTotal || total) / pageSize)) : 1;	const handleSelect = (prospect: ProspectListItem) => {
		onSelect(prospect);
		onClose();
	};

	const handleToggleSelect = (prospectId: string) => {
		setSelectedMergeIds((prev) =>
			prev.includes(prospectId) ? prev.filter((id) => id !== prospectId) : [...prev, prospectId]
		);
	};

	const handleMerge = () => {
		if (onMerge && selectedMergeIds.length > 0) {
			onMerge(selectedMergeIds);
		}
	};

	if (!isOpen) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
			<div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
				<div className="flex items-center justify-between border-b border-gray-200 p-6">
					<div>
						<p className="text-xs uppercase tracking-wide text-gray-400">{t.selectListSubtitle}</p>
						<h3 className="mt-1 text-lg font-semibold text-gray-900">{t.selectListTitle}</h3>
					</div>
					<button
						type="button"
						onClick={onClose}
						className="rounded-lg p-2 text-gray-400 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-600"
						aria-label="Close prospect list modal"
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				<div className="space-y-6 p-6 max-h-[80vh] overflow-y-auto">
					{/* Merge Button Section */}
					{onMerge && selectedMergeIds.length > 0 && (
						<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<GitMerge className="h-5 w-5 text-blue-600" />
									<span className="text-sm font-medium text-blue-900">
										{language === "vi" 
											? `Đã chọn ${selectedMergeIds.length} danh sách` 
											: `${selectedMergeIds.length} list(s) selected`}
									</span>
								</div>
								<button
									type="button"
									onClick={handleMerge}
									className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
								>
									<GitMerge className="h-4 w-4" />
									{language === "vi" ? "Gộp danh sách" : "Merge Lists"}
								</button>
							</div>
						</div>
					)}

					<div className="relative">
						<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
						<input
							type="text"
							value={searchTerm}
							onChange={(event) => {
								setSearchTerm(event.target.value);
								setPage(1);
							}}
							placeholder={t.searchByName}
							className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>

					<div className="overflow-hidden rounded-xl border border-gray-200">
						{isLoading ? (
							<div className="flex min-h-[200px] flex-col items-center justify-center space-y-3 bg-white">
								<Loader2 className="h-6 w-6 animate-spin text-blue-500" />
								<span className="text-sm text-gray-500">{t.loading}</span>
							</div>
						) : error ? (
							<div className="flex min-h-[200px] items-center justify-center bg-white p-6 text-sm text-gray-500">
								{t.noResults}
							</div>
						) : filteredLists.length === 0 ? (
							<div className="flex min-h-[200px] items-center justify-center bg-white p-6 text-sm text-gray-500">
								{t.noResults}
							</div>
						) : (
							<div className="overflow-x-auto bg-white">
								<table className="min-w-full divide-y divide-gray-200 text-sm">
									<thead className="bg-gray-50">
										<tr>
											{onMerge && (
												<th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
													<input
														type="checkbox"
														onChange={(e) => {
															if (e.target.checked) {
																setSelectedMergeIds(filteredLists.map((p) => String(p.id)));
															} else {
																setSelectedMergeIds([]);
															}
														}}
														checked={
															filteredLists.length > 0 &&
															selectedMergeIds.length === filteredLists.length
														}
														className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
													/>
												</th>
											)}
											<th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
												{t.tableHeaders.id}
											</th>
											<th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
												{t.tableHeaders.name}
											</th>
											<th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
												{t.tableHeaders.total}
											</th>											
											<th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
												{t.tableHeaders.description}
											</th>
											{!onMerge && (
												<th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
													{t.tableHeaders.actions}
												</th>
											)}
										</tr>
									</thead>
									<tbody className="divide-y divide-gray-200">
										{filteredLists.map((prospect) => {
											const isSelected = selectedProspectId === prospect.id;
											const isMergeSelected = selectedMergeIds.includes(String(prospect.id));
											return (
												<tr
													key={prospect.id}
													className={`transition-colors duration-150 ${
														isSelected ? "bg-blue-50" : isMergeSelected ? "bg-green-50" : "hover:bg-gray-50"
													}`}
												>
													{onMerge && (
														<td className="px-4 py-4">
															<input
																type="checkbox"
																checked={isMergeSelected}
																onChange={() => handleToggleSelect(String(prospect.id))}
																className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
															/>
														</td>
													)}
													<td className="px-6 py-4 font-medium text-gray-900">{prospect.id}</td>
													<td className="px-6 py-4 text-gray-700">
														<div className="flex items-center gap-2">
															<Users className="h-4 w-4 text-blue-500" />
															<span>{prospect.name}</span>
														</div>
													</td>
													<td className="px-6 py-4">
														<span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
															{prospect.list_id.length} {language === "vi" ? "liên hệ" : "contacts"}
														</span>
													</td>
													<td className="px-6 py-4 text-gray-500">{prospect.description || "-"}</td>
													{!onMerge && (
														<td className="px-6 py-4 text-right">
															<button
																type="button"
																onClick={() => handleSelect(prospect)}
																className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
																	isSelected
																		? "bg-blue-600 text-white hover:bg-blue-700"
																		: "border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100"
																}`}
															>
																<CheckCircle className="h-4 w-4" />
																{t.select}
															</button>
														</td>
													)}
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						)}
					</div>

					<div className="flex items-center justify-between text-sm text-gray-500">
						<span>
							{t.showing} {filteredLists.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} {t.of} {filteredTotal || total || 0} {t.lists}
							{isFetching ? <span className="ml-2 text-blue-500">...</span> : null}
						</span>
						<div className="flex items-center gap-2">
							<button
								type="button"
								onClick={() => setPage((current) => Math.max(1, current - 1))}
								disabled={page === 1}
								className="rounded-lg border border-gray-300 px-3 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
							>
								{t.previous}
							</button>
							<span className="text-gray-500">
								{page} / {totalPages}
							</span>
							<button
								type="button"
								onClick={() => setPage((current) => (totalPages ? Math.min(totalPages, current + 1) : current + 1))}
								disabled={page >= totalPages}
								className="rounded-lg border border-gray-300 px-3 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
							>
								{t.next}
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ProspectModal;
