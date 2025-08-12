export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          Welcome to Hostel Management System
        </h1>
        <p className="text-center text-lg text-muted-foreground mb-8">
          A comprehensive multi-tenant SaaS platform for managing hostels, PGs, and similar accommodations.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/login"
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Login
          </a>
          <a
            href="/signup"
            className="rounded-lg border border-input bg-background px-6 py-3 hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Sign Up
          </a>
        </div>
      </div>
    </main>
  )
}