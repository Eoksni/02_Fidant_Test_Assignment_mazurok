import ErrorMsg from "@/pages-components/ErrorMsg";
import { useLogin } from "@/pages-lib/auth/session";
import { preloadStats } from "@/pages-lib/usage/stats";
import { assertString } from "@/pages-lib/utils";
import { useRouter } from "next/router";
import { SubmitEvent } from "react";

export default function LoginPage() {
  const router = useRouter();
  const {
    data: success,
    error,
    isMutating: loading,
    trigger: login,
  } = useLogin({
    onSuccess() {
      const redirectUrl =
        typeof router.query.redirect === "string"
          ? router.query.redirect
          : "/usage/stats";
      router.push(redirectUrl);
      if (redirectUrl === "/usage/stats") preloadStats();
    },
    throwOnError: false,
  });

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    assertString(email);
    login({ email });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-900">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white">API Dashboard</h1>
          <p className="text-slate-500 mt-1.5 text-sm">Track your daily API usage</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl p-8">
          {/* Demo accounts */}
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Quick login — demo accounts
          </p>
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              type="button"
              onClick={() => login({ email: "alice@lala" })}
              disabled={loading}
              className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl bg-emerald-950 border border-emerald-800 hover:bg-emerald-900 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="text-emerald-400 font-semibold text-sm">Starter</span>
              <span className="text-emerald-700 text-xs">alice</span>
            </button>
            <button
              type="button"
              onClick={() => login({ email: "bob@lala" })}
              disabled={loading}
              className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl bg-blue-950 border border-blue-800 hover:bg-blue-900 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="text-blue-400 font-semibold text-sm">Pro</span>
              <span className="text-blue-700 text-xs">bob</span>
            </button>
            <button
              type="button"
              onClick={() => login({ email: "sally@lala" })}
              disabled={loading}
              className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl bg-violet-950 border border-violet-800 hover:bg-violet-900 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="text-violet-400 font-semibold text-sm">Executive</span>
              <span className="text-violet-700 text-xs">sally</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-slate-600 text-xs">or sign in with email</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                required
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer text-sm"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {Boolean(error) && (
            <div className="mt-4">
              <ErrorMsg error={error} />
            </div>
          )}
          {success === true && (
            <p className="mt-4 text-emerald-400 text-sm text-center">
              Login successful, redirecting…
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
