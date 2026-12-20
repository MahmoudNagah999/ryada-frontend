import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { PrivateLayout } from '@/routes/layouts/PrivateLayout'
import { PublicLayout } from '@/routes/layouts/PublicLayout'
import { LoginPage } from '@/routes/pages/LoginPage'
import { NotFoundPage } from '@/routes/pages/NotFoundPage'
import { PlayersPage } from '@/routes/pages/PlayersPage'
import { paths } from '@/routes/paths'

/**
 * The route tree is kept apart from the router so a test can run it with a
 * memory router.
 */
export const appRoutes: RouteObject[] = [
  // For now "/" goes to the login page; later it sends a signed-in user to their sport.
  { path: paths.root, element: <Navigate to={paths.login} replace /> },
  // A layout route has no path of its own, it wraps its children with the layout.
  {
    element: <PublicLayout />,
    children: [{ path: paths.login, element: <LoginPage /> }],
  },
  {
    element: <PrivateLayout />,
    children: [{ path: paths.players, element: <PlayersPage /> }],
  },
  { path: '*', element: <NotFoundPage /> },
]

export function createAppRouter() {
  return createBrowserRouter(appRoutes)
}
