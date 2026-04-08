import { requireServerSessionAuthed } from "@/lib/auth";
import UsageStats from "@/pages-components/usage/stats";
import { useLogout } from "@/pages-lib/auth/session";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";

export const getServerSideProps = (async (context) => {
  const { shouldReturn } = await requireServerSessionAuthed(
    context.req,
    context.res,
  );
  if (shouldReturn) return shouldReturn;

  return { props: {} };
}) satisfies GetServerSideProps;

export default function StatsPage() {
  const router = useRouter();
  const {
    data: loggedout,
    trigger: logout,
  } = useLogout({
    onSuccess() {
      router.push("/login");
    },
    throwOnError: false,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-950/60 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow shadow-indigo-900">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-white font-semibold text-sm">API Dashboard</span>
          </div>
          <button
            type="button"
            onClick={() => logout(null, { optimisticData: true })}
            className="flex items-center gap-2 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 px-3.5 py-2 rounded-lg transition-all text-sm cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {loggedout && (
          <p className="mb-6 text-slate-500 text-sm text-center">Redirecting to login…</p>
        )}
        <UsageStats />
      </main>
    </div>
  );
}
