import { Outlet } from 'react-router'

/** Pages for visitors who are not signed in: a centered card on the page background. */
export function PublicLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-4 md:p-6">
        <Outlet />
      </div>
    </main>
  )
}
