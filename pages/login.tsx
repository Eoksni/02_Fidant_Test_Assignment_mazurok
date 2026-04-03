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
    <div>
      <button
        type="button"
        onClick={() => login({ email: "alice@lala" })}
        disabled={loading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-2"
      >
        Login as starter user
      </button>
      <button
        type="button"
        onClick={() => login({ email: "bob@lala" })}
        disabled={loading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-2"
      >
        Login as pro user
      </button>
      <button
        type="button"
        onClick={() => login({ email: "sally@lala" })}
        disabled={loading}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-2"
      >
        Login as executive user
      </button>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Email (enter alice@lala to login)"
          required
          className="w-96 border m-2"
        />
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded m-2"
          disabled={loading}
          type="submit"
        >
          Login
        </button>
        {loading === true && <div>Loading...</div>}
        {Boolean(error) && <ErrorMsg error={error} />}
        {success === true && <div>Login successful, redirecting...</div>}
      </form>
    </div>
  );
}
