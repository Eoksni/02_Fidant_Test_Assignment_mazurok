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
    // we are using logout with optimistic data, so no need to check for loading or error state
    trigger: logout,
  } = useLogout({
    onSuccess() {
      router.push("/login");
    },
    throwOnError: false,
  });

  return (
    <div>
      <div>Hello from stats page</div>
      <button
        type="button"
        onClick={() => logout(null, { optimisticData: true })}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        Logout
      </button>
      {loggedout && <div>Redirecting to login page...</div>}
      <UsageStats />
    </div>
  );
}
