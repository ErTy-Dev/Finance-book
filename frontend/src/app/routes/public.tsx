import { lazy } from 'react';

// Ленивая загрузка публичных страниц
const LoginPage = lazy(() => import('../../pages/auth/login-page').then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('../../pages/auth/register-page').then(module => ({ default: module.RegisterPage })));
const NotFoundPage = lazy(() => import('../../pages/not-found-page').then(module => ({ default: module.NotFoundPage })));

export const publicRoutes = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];
