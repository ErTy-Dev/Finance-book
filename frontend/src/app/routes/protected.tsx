import { Layout } from '../../widgets/layout';

// Импортируем конфигурации страниц из index файлов
import { dashboardPageConfig } from '@/pages/dashboard';
import { transactionsPageConfig } from '@/pages/transactions';
import { accountsPageConfig } from '@/pages/accounts';
import { categoriesPageConfig } from '@/pages/categories';
import { analyticsPageConfig } from '@/pages/analytics';
import { currencyPageConfig } from '@/pages/currency';
import { historyPageConfig } from '@/pages/history';
import { settingsPageConfig } from '@/pages/settings';
import { transactionsPrintPageConfig } from '@/pages/transactions/print';
import { analyticsPrintPageConfig } from '@/pages/analytics/print';

export const protectedRoutes = [
	{
		path: '/',
		element: <Layout />,
		children: [
			dashboardPageConfig,
			transactionsPageConfig,
			accountsPageConfig,
			categoriesPageConfig,
			analyticsPageConfig,
			currencyPageConfig,
			historyPageConfig,
			settingsPageConfig,
		],
	},
	transactionsPrintPageConfig,
	analyticsPrintPageConfig,
];
