import { Link } from 'react-router'
import { paths } from '@/routes/paths'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <h1 className="text-2xl font-bold text-primary">Page not found</h1>
      <p className="text-sm text-muted-foreground">This page does not exist.</p>
      <Link to={paths.root} className="text-sm font-medium text-primary underline">
        Back to the start
      </Link>
    </main>
  )
}
