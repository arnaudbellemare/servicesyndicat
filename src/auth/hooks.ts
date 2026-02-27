import { useAuthContext } from "./AuthProvider";

export function useSession() {
  return useAuthContext().session;
}

export function useCurrentUser() {
  return useAuthContext().user;
}

export function useAuthLoading() {
  return useAuthContext().isLoading;
}
