import { createBrowserRouter, RouterProvider as ReactRouterProvider } from 'react-router-dom';
import { publicRoutes } from '../routes/public';
import { protectedRoutes } from '../routes/protected';
import { ProtectedRoute } from '../routes/protected-route';

const router = createBrowserRouter([
  ...publicRoutes,
  {
    path: '/',
    element: <ProtectedRoute />,
    children: protectedRoutes,
  },
]);

export const RouterProvider = () => {
  return <ReactRouterProvider router={router} />;
};
