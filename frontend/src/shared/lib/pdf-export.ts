/**
 * Утилиты для экспорта в PDF с поддержкой современных CSS стилей
 */

export interface PDFExportOptions {
	filename?: string;
	format?: 'A4' | 'A3' | 'Letter';
	orientation?: 'portrait' | 'landscape';
	margin?: number;
}

/**
 * Экспорт в PDF через отдельную страницу печати
 * Поддерживает все современные CSS стили включая oklch
 */
export const exportToPDFViaPrint = (url: string, filters: Record<string, unknown> = {}) => {
	// Создаем URL с параметрами фильтров
	const params = new URLSearchParams();
	Object.entries(filters).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== '') {
			params.set(key, String(value));
		}
	});
	console.log('Exporting PDF...');

	const printUrl = `${url}?${params.toString()}`;

	// Проверяем поддержку window.open
	if (typeof window.open !== 'function') {
		throw new Error('Браузер не поддерживает открытие новых окон');
	}

	// Открываем страницу печати в новом окне
	const printWindow = window.open(printUrl, '_blank');
	if (!printWindow) {
		// Fallback: открываем в том же окне
		window.location.href = printUrl;
		return;
	}

	// Проверяем, что окно не заблокировано
	if (printWindow.closed || typeof printWindow.closed === 'undefined') {
		// Fallback: открываем в том же окне
		window.location.href = printUrl;
	}
};

/**
 * Простая функция экспорта через печать
 */
export const exportToPDF = (url: string, filters: Record<string, unknown> = {}) => {
	exportToPDFViaPrint(url, filters);
};
