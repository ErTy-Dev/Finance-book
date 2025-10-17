import { lazy } from 'react';
import { Layout } from '../../widgets/layout';

// Ленивая загрузка защищенных страниц
const DashboardPage = lazy(() => import('../../pages/dashboard/dashboard-page').then(module => ({ default: module.DashboardPage })));
const TransactionsPage = lazy(() => import('../../pages/transactions/transactions-page'));
const CategoriesPage = lazy(() => import('../../pages/categories/categories-page').then(module => ({ default: module.CategoriesPage })));
const AccountsPage = lazy(() => import('../../pages/accounts/accounts-page').then(module => ({ default: module.AccountsPage })));
const CurrencyPage = lazy(() => import('../../pages/currency/currency-page').then(module => ({ default: module.CurrencyPage })));
const HistoryPage = lazy(() => import('../../pages/history/history-page').then(module => ({ default: module.HistoryPage })));
const AnalyticsPage = lazy(() => import('../../pages/analytics/analytics-page').then(module => ({ default: module.AnalyticsPage })));
const SettingsPage = lazy(() => import('../../pages/settings/settings-page').then(module => ({ default: module.SettingsPage })));
const ErrorTestPage = lazy(() => import('../../pages/error-test/error-test-page').then(module => ({ default: module.ErrorTestPage })));

export const protectedRoutes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'transactions',
        element: <TransactionsPage />,
      },
      {
        path: 'categories',
        element: <CategoriesPage />,
      },
      {
        path: 'accounts',
        element: <AccountsPage />,
      },
      {
        path: 'currency',
        element: <CurrencyPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
      {
        path: 'history',
        element: <HistoryPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: 'error-test',
        element: <ErrorTestPage />,
      },
    ],
  },
];
