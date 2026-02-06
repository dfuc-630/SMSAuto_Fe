import { useEffect, useMemo, useState } from "react";
import { CalendarDays, RefreshCcw } from "lucide-react";
import { dashboardTranslations } from "../../config/dashboard_i18n";

type DashboardTranslations = typeof dashboardTranslations.vi;

interface DailyMetric {
	date: string;
	sent: number;
	received: number;
	success: number;
	failed: number;
	uniqueSent: number;
	uniqueReplied: number;
}

interface TableComponentProps {
	language: "vi" | "en";
	translations: DashboardTranslations;
}

const AVAILABLE_DAYS = 30;
const ROWS_PER_PAGE = 10;

const generateMockDailyMetrics = (): DailyMetric[] => {
	const today = new Date();

	return Array.from({ length: AVAILABLE_DAYS }, (_, index) => {
		const current = new Date(today);
		current.setDate(today.getDate() - index);

		const sent = 200 + Math.floor(Math.random() * 220);
		const success = Math.max(0, Math.floor(sent * (0.82 + Math.random() * 0.1)));
		const failed = Math.max(sent - success, 0);
		const received = 80 + Math.floor(Math.random() * 160);
		const uniqueSent = Math.max(1, Math.min(success, Math.floor(success * (0.45 + Math.random() * 0.2))));
		const uniqueReplied = Math.max(0, Math.min(uniqueSent, Math.floor(received * (0.28 + Math.random() * 0.22))));

		return {
			date: current.toISOString(),
			sent,
			received,
			success,
			failed,
			uniqueSent,
			uniqueReplied,
		};
	});
};

const formatDate = (isoDate: string, locale: string) => {
	const date = new Date(isoDate);
	return new Intl.DateTimeFormat(locale, {
		weekday: "short",
		day: "2-digit",
		month: "2-digit",
	}).format(date);
};

const formatDateTime = (isoDate: string, locale: string) => {
	const date = new Date(isoDate);
	return new Intl.DateTimeFormat(locale, {
		day: "2-digit",
		month: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
};

export default function TableComponent({ language, translations }: TableComponentProps) {
	const [rows, setRows] = useState<DailyMetric[]>([]);
	const [totalItems, setTotalItems] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [isLoading, setIsLoading] = useState(true);
	const [lastUpdated, setLastUpdated] = useState<string>("");

	const locale = language === "vi" ? "vi-VN" : "en-US";
	const totalPages = Math.max(1, Math.ceil(totalItems / ROWS_PER_PAGE));

	useEffect(() => {
		setCurrentPage(1);
	}, [language]);

	useEffect(() => {
		setIsLoading(true);
		const timeout = setTimeout(() => {
			// Mock API placeholder until real endpoint is provided.
			const dataset = generateMockDailyMetrics();
			const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
			const paginated = dataset.slice(startIndex, startIndex + ROWS_PER_PAGE);

			setRows(paginated);
			setTotalItems(dataset.length);
			setLastUpdated(new Date().toISOString());
			setIsLoading(false);
		}, 400);

		return () => clearTimeout(timeout);
	}, [language, currentPage]);

	const formattedRows = useMemo(() => {
		if (rows.length === 0) {
			return [] as Array<DailyMetric & { label: string }>;
		}

		return rows.map((row) => ({
			...row,
			label: formatDate(row.date, locale),
		}));
	}, [rows, locale]);

	const paginationPages = useMemo(() => {
		if (!totalPages) {
			return [] as number[];
		}

		const maxButtons = 5;
		if (totalPages <= maxButtons) {
			return Array.from({ length: totalPages }, (_, index) => index + 1);
		}

		if (currentPage <= 3) {
			return Array.from({ length: maxButtons }, (_, index) => index + 1);
		}

		if (currentPage >= totalPages - 2) {
			return Array.from({ length: maxButtons }, (_, index) => totalPages - 4 + index);
		}

		return Array.from({ length: maxButtons }, (_, index) => currentPage - 2 + index);
	}, [currentPage, totalPages]);

	const handlePageChange = (page: number) => {
		if (page < 1 || page > totalPages || page === currentPage) {
			return;
		}
		setCurrentPage(page);
	};

	return (
		<div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 mb-8">
			<div className="flex items-center justify-between mb-6">
				<div className="flex items-center">
					<div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-md">
						<CalendarDays className="h-5 w-5 text-white" />
					</div>
					<div>
						<h3 className="text-lg font-semibold text-gray-900">
							{translations.dailyTableTitle}
						</h3>
						<p className="text-sm text-gray-500">
							{translations.dailyTableSubtitle}
						</p>
					</div>
				</div>
				<div className="flex items-center space-x-2 text-xs text-gray-500">
					<RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
					{!isLoading && lastUpdated ? (
						<span>
							{translations.lastUpdatedLabel}: {formatDateTime(lastUpdated, locale)}
						</span>
					) : (
						<span>{translations.loading}</span>
					)}
				</div>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full">
					<thead>
						<tr className="border-b border-gray-200">
							<th className="text-left py-3 px-4 font-semibold text-gray-700">{translations.tableDateColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableSentColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableReceivedColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableSuccessColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableFailedColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableUniqueSentColumn}</th>
							<th className="text-center py-3 px-4 font-semibold text-gray-700">{translations.tableUniqueRepliedColumn}</th>
						</tr>
					</thead>
					<tbody>
						{isLoading ? (
							Array.from({ length: ROWS_PER_PAGE }).map((_, index) => (
								<tr key={index} className="border-b border-gray-100">
									{Array.from({ length: 7 }).map((__, cellIndex) => (
										<td key={cellIndex} className="py-3 px-4">
											<div className="h-4 bg-gray-200 rounded animate-pulse" />
										</td>
									))}
								</tr>
							))
						) : formattedRows.length > 0 ? (
							formattedRows.map((row) => (
								<tr key={row.date} className="border-b border-gray-100 hover:bg-gray-50">
									<td className="py-3 px-4 text-sm font-medium text-gray-900">{row.label}</td>
									<td className="py-3 px-4 text-center text-sm text-gray-700">{row.sent.toLocaleString(locale)}</td>
									<td className="py-3 px-4 text-center text-sm text-gray-700">{row.received.toLocaleString(locale)}</td>
									<td className="py-3 px-4 text-center text-sm text-green-600 font-semibold">{row.success.toLocaleString(locale)}</td>
									<td className="py-3 px-4 text-center text-sm text-red-600 font-semibold">{row.failed.toLocaleString(locale)}</td>
									<td className="py-3 px-4 text-center text-sm text-gray-700">{row.uniqueSent.toLocaleString(locale)}</td>
									<td className="py-3 px-4 text-center text-sm text-gray-700">{row.uniqueReplied.toLocaleString(locale)}</td>
								</tr>
							))
						) : (
							<tr>
								<td colSpan={7} className="py-6 text-center text-sm text-gray-500">
									{translations.tableNoData}
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs text-gray-500">
				{!isLoading && lastUpdated && (
					<span>
						{translations.lastUpdatedLabel}: {formatDateTime(lastUpdated, locale)}
					</span>
				)}
			</div>

			{totalPages > 1 && (
				<div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
					<div className="text-xs text-gray-500">
						{translations.page} {currentPage} {translations.ofTotal} {totalPages}
					</div>
					<div className="flex items-center space-x-2">
						<button
							onClick={() => handlePageChange(currentPage - 1)}
							disabled={currentPage === 1 || isLoading}
							className="px-3 py-2 text-xs font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
						>
							{translations.previousButton}
						</button>
						<div className="flex space-x-1">
							{paginationPages.map((pageNumber) => (
								<button
									key={pageNumber}
									onClick={() => handlePageChange(pageNumber)}
									className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors duration-200 ${
										currentPage === pageNumber
											? "bg-blue-600 text-white"
											: "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
									}`}
									disabled={isLoading}
								>
									{pageNumber}
								</button>
							))}
						</div>
						<button
							onClick={() => handlePageChange(currentPage + 1)}
							disabled={currentPage === totalPages || isLoading}
							className="px-3 py-2 text-xs font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
						>
							{translations.nextButton}
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
