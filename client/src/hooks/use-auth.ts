import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";
import { api } from "@shared/routes";

type Credentials = {
  email: string;
  password: string;
};

type RegistrationDetails = Credentials & {
  firstName: string;
  lastName?: string;
};

async function submitLocalAuth(path: string, method: "login" | "register", body: Credentials | RegistrationDetails) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  if (!response.ok) {
    let message = `Unable to ${method === "login" ? "sign in" : "create account"} (${response.status}).`;
    try {
      const payload: unknown = await response.json();
      if (payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string") {
        message = payload.message;
      }
    } catch {
      // Keep the HTTP status message if the server response isn't JSON.
    }
    throw new Error(message);
  }

  return response.json() as Promise<User>;
}

async function fetchUser(): Promise<User | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function logout(): Promise<void> {
  window.location.href = "/api/logout";
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}

export function useLocalAuth() {
  const queryClient = useQueryClient();
  const onSuccess = (user: User) => {
    queryClient.removeQueries();
    queryClient.setQueryData(["/api/auth/user"], user);
  };

  const login = useMutation({
    mutationFn: (credentials: Credentials) =>
      submitLocalAuth(api.auth.login.path, "login", credentials),
    onSuccess,
  });

  const register = useMutation({
    mutationFn: (details: RegistrationDetails) =>
      submitLocalAuth(api.auth.register.path, "register", details),
    onSuccess,
  });

  return { login, register };
}
