import { Outlet } from 'react-router'

/**
 * Pages for signed-in users. Only an outlet for now; the real shell (sidebar,
 * header) comes later.
 */
export function PrivateLayout() {
  return <Outlet />
}
