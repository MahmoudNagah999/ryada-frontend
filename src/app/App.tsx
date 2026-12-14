function App() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <section className="w-full max-w-sm rounded-lg border border-border bg-card p-4 md:p-6">
        <h1 className="text-2xl font-bold text-primary">RYADA</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sports club management · إدارة النوادي</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-success px-3 py-1 text-sm text-success-foreground">
            Active
          </span>
          <span className="rounded-full bg-danger px-3 py-1 text-sm text-danger-foreground">
            Expired
          </span>
          <span className="rounded-full bg-warning px-3 py-1 text-sm text-warning-foreground">
            Excused
          </span>
          <span className="rounded-full bg-neutral px-3 py-1 text-sm text-neutral-foreground">
            Not recorded
          </span>
        </div>

        <button
          type="button"
          className="mt-6 min-h-11 w-full rounded-lg bg-primary font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Get started
        </button>
      </section>
    </main>
  )
}

export default App
