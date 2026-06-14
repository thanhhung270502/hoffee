import { getSession } from "@/lib/session";
import { findUserById } from "@/server/user/user.repository";
import { logout } from "@/app/actions/auth";
import { ThemeToggle } from "@/shared/components/theme-toggle";

export async function DashboardPage() {
  const session = await getSession();
  const user = session?.userId ? await findUserById(session.userId) : null;

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Navbar */}
      <nav className="border-b border-border bg-surface/80 backdrop-blur-xl sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">☕</span>
            <span className="text-foreground font-semibold text-lg tracking-tight">
              Hoffee
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logout}>
              <button
                id="logout-btn"
                type="submit"
                className="px-4 py-1.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-surface-raised border border-transparent hover:border-border transition-all duration-150"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-14 space-y-6">
        {/* Welcome card */}
        <div className="glass rounded-2xl p-8 shadow-lg shadow-neutral-300/40 dark:shadow-neutral-900/40">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 text-xl">
              ☕
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Good to see you{user?.name ? `, ${user.name}` : ""}!
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Signed in as{" "}
                <span className="text-accent font-medium">{user?.email}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Orders this month", value: "—", icon: "🛍️" },
            { label: "Favourite drink", value: "—", icon: "❤️" },
            { label: "Loyalty points", value: "—", icon: "⭐" },
          ].map(({ label, value, icon }) => (
            <div
              key={label}
              className="bg-surface border border-border rounded-2xl p-5 transition-colors duration-300"
            >
              <p className="text-xl mb-3">{icon}</p>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Coming soon */}
        <div className="bg-accent/8 dark:bg-accent/10 border border-accent/20 rounded-2xl p-6 text-center">
          <p className="text-accent text-sm font-medium">
            ✨ More features coming soon — stay tuned for your daily brew
            experience.
          </p>
        </div>
      </main>
    </div>
  );
}
