import type { ApiErrorDto } from "@/lib/error";
import type { AuthSessionPostRequestBody } from "@/pages/api/auth/session";
import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

async function login(url: string, { arg }: { arg: { email: string } }) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: arg.email,
    } satisfies AuthSessionPostRequestBody),
  });
  if (!response.ok) {
    const body: ApiErrorDto = await response.json();
    console.error(body);
    throw new Error(body.message);
  }
  return true;
}

export function useLogin(options: {
  onSuccess(): void;
  throwOnError: boolean;
}) {
  return useSWRMutation("/api/auth/session", login, options);
}

async function logout(url: string) {
  const response = await fetch(url, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    const body: ApiErrorDto = await response.json();
    throw new Error(body.message);
  }
  return true;
}

export function useLogout(options: {
  onSuccess(): void;
  throwOnError: boolean;
}) {
  const { mutate } = useSWRConfig();
  const clearCache = () => mutate(() => true, undefined, { revalidate: false });

  return useSWRMutation("/api/auth/session", logout, {
    ...options,
    onSuccess() {
      clearCache();
      options.onSuccess();
    },
  });
}
