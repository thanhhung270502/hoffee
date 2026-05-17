import { getSession } from "@/lib/session";
import { findUserById } from "@/server/user/user.repository";
import { logout } from "@/app/actions/auth";

export async function DashboardPage() {
  const session = await getSession();
  const user = session?.userId ? await findUserById(session.userId) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-espresso-950 via-espresso-900 to-warm-950">
      {/* Navbar */}
      <nav className="border-b border-warm-800/30 bg-espresso-950/70 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">☕</span>
            <span className="text-warm-100 font-semibold text-lg tracking-tight">
              Hoffee
            </span>
          </div>
          <form action={logout}>
            <button
              id="logout-btn"
              type="submit"
              className="px-4 py-1.5 rounded-xl text-sm font-medium text-warm-400 hover:text-warm-100 hover:bg-warm-800/30 border border-transparent hover:border-warm-700/30 transition-all duration-150"
            >
              Sign out
            </button>
          </form>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-14 space-y-6">
        {/* Welcome card */}
        <div className="bg-espresso-900/60 backdrop-blur-xl border border-warm-800/30 rounded-2xl p-8 shadow-xl shadow-espresso-950/40">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-600/30 flex items-center justify-center flex-shrink-0 text-xl">
              ☕
            </div>
            <div>
              <h1 className="text-2xl font-bold text-warm-50">
                Good to see you{user?.name ? `, ${user.name}` : ""}!
              </h1>
              <p className="text-warm-500 text-sm mt-1">
                Signed in as{" "}
                <span className="text-brand-400 font-medium">
                  {user?.email}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Stat cards row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Orders this month", value: "—", icon: "🛍️" },
            { label: "Favourite drink", value: "—", icon: "❤️" },
            { label: "Loyalty points", value: "—", icon: "⭐" },
          ].map(({ label, value, icon }) => (
            <div
              key={label}
              className="bg-espresso-900/40 border border-warm-800/20 rounded-2xl p-5"
            >
              <p className="text-xl mb-3">{icon}</p>
              <p className="text-2xl font-bold text-warm-100">{value}</p>
              <p className="text-xs text-warm-600 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Coming soon banner */}
        <div className="bg-brand-900/20 border border-brand-700/20 rounded-2xl p-6 text-center">
          <p className="text-brand-300 text-sm font-medium">
            ✨ More features coming soon — stay tuned for your daily brew
            experience.
          </p>
        </div>
      </main>
    </div>
  );
}
