import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";
import { supabase, isSupabaseConfigured, setRememberMe } from "./supabaseClient";
import type { User, Session } from "@supabase/supabase-js";

export type UserRole = "admin" | "manager" | "accountant" | "maintenance" | "board_member" | "co_owner" | "tenant";

export interface UserPermissions {
  roles: UserRole[];
  managedBuildings: string[];
  ownedUnits: string[];
  rentedUnits: string[];
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  permissions: UserPermissions | null;
  isLoading: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isBoardMember: boolean;
  isCoOwner: boolean;
  isTenant: boolean;
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USER_KEY = "demo-user";

function getDemoUser(): { user: User; permissions: UserPermissions } | null {
  const demoData = localStorage.getItem(DEMO_USER_KEY);
  if (!demoData) return null;
  
  try {
    const parsed = JSON.parse(demoData);
    const roles = parsed.roles || ["co_owner"];
    
    const mockUser = {
      id: "demo-user-id",
      aud: "authenticated",
      email: parsed.email || "demo@user.com",
      user_metadata: { full_name: parsed.name || "Demo User" },
      app_metadata: {
        roles: roles,
        managed_buildings: [],
        owned_units: ["unit-001"],
        rented_units: [],
      },
      created_at: new Date().toISOString(),
    } as unknown as User;

    const permissions: UserPermissions = {
      roles: roles,
      managedBuildings: [],
      ownedUnits: ["unit-001"],
      rentedUnits: [],
    };

    return { user: mockUser, permissions };
  } catch {
    return null;
  }
}

function extractPermissions(user: User | null): UserPermissions | null {
  if (!user) return null;
  
  const metadata = user.app_metadata as Record<string, unknown> | undefined;
  return {
    roles: (metadata?.roles as UserRole[]) || [],
    managedBuildings: (metadata?.managed_buildings as string[]) || [],
    ownedUnits: (metadata?.owned_units as string[]) || [],
    rentedUnits: (metadata?.rented_units as string[]) || [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for demo user first
    const demoUser = getDemoUser();
    if (demoUser) {
      setUser(demoUser.user);
      setPermissions(demoUser.permissions);
      setIsLoading(false);
      return;
    }

    // Real Supabase auth
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setPermissions(extractPermissions(session?.user ?? null));
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setPermissions(extractPermissions(session?.user ?? null));
    });

    return () => subscription.unsubscribe();
  }, []);

  const hasRole = (role: UserRole): boolean => {
    return permissions?.roles.includes(role) ?? false;
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.some(role => hasRole(role));
  };

  const signIn = async (email: string, password: string, rememberMe = true) => {
    setRememberMe(rememberMe);
    if (!isSupabaseConfigured) {
      // Demo mode - just set localStorage
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify({
        email: email || "demo@user.com",
        roles: ["co_owner"],
        name: "Demo User"
      }));
      window.location.reload();
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    // Always clear demo user
    localStorage.removeItem(DEMO_USER_KEY);
    
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    } else {
      window.location.href = "/login";
    }
  };

  const value: AuthContextValue = {
    user,
    session,
    permissions,
    isLoading,
    isAdmin: hasRole("admin"),
    isManager: hasAnyRole(["admin", "manager"]),
    isBoardMember: hasRole("board_member"),
    isCoOwner: hasRole("co_owner"),
    isTenant: hasRole("tenant"),
    hasRole,
    hasAnyRole,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
