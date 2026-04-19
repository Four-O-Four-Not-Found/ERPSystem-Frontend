import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { staffApi } from "../features/users/api/staffApi";
import { auditApi } from "../features/audit/api/auditApi";

export type UserRole = "admin" | "cashier" | "inventory_manager";

export const roleDefaultRoute: Record<UserRole, string> = {
  admin: "/",
  cashier: "/pos",
  inventory_manager: "/",
};

export const roleAllowedRoutes: Record<UserRole, string[]> = {
  admin: [
    "/", 
    "/admin/inventory", 
    "/admin/suppliers", 
    "/admin/finance", 
    "/admin/users", 
    "/admin/transactions", 
    "/admin/settings",
    "/profile", 
    "/pos", 
    "/warehouse", 
    "/dispatch"
  ],
  cashier: ["/pos", "/admin/transactions", "/profile"],
  inventory_manager: [
    "/",
    "/admin/inventory", 
    "/admin/suppliers", 
    "/admin/transactions",
    "/profile", 
    "/warehouse", 
    "/dispatch",
    "/pos"
  ],
};

type AuthUser = {
  staff_id: string;
  staff_type: UserRole;
  email: string;
  firstname: string;
  lastname: string;
};

type LegacyAuthUser = {
  username?: string;
  email?: string;
  name?: string;
  role?: UserRole;
};

type LoginCredentials = {
  username: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{
    success: boolean;
    message?: string;
    role?: UserRole;
  }>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateUserProfile: (profile: Partial<Pick<AuthUser, "firstname" | "lastname">>) => void;
};

const AUTH_STORAGE_KEY = "waresense-auth";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isUserRole(value: unknown): value is UserRole {
  return value === "admin" || value === "cashier" || value === "inventory_manager";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    // Synchronous initialization to prevent redirect loops on refresh
    const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
    const token = window.localStorage.getItem("token");
    
    // Strict requirement: Both session metadata and bearer token must exist
    if (!storedUser || !token) {
      if (storedUser || token) {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
        window.localStorage.removeItem("token");
      }
      return null;
    }

    try {
      const parsedUser = JSON.parse(storedUser) as Partial<AuthUser> & LegacyAuthUser;
      if (
        typeof parsedUser.staff_id === "string" &&
        isUserRole(parsedUser.staff_type) &&
        typeof parsedUser.email === "string" &&
        typeof parsedUser.firstname === "string" &&
        typeof parsedUser.lastname === "string"
      ) {
        return {
          staff_id: parsedUser.staff_id,
          staff_type: parsedUser.staff_type,
          email: parsedUser.email,
          firstname: parsedUser.firstname,
          lastname: parsedUser.lastname,
        };
      }
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.localStorage.removeItem("token");
    }
    return null;
  });

  const [createAuditLog] = auditApi.useCreateAuditLogMutation();
  const [loginApi] = staffApi.useLoginMutation();

  useEffect(() => {
    // Storage sync check - logout if either the metadata or token is removed
    const syncCheck = () => {
      const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
      const token = window.localStorage.getItem("token");
      if ((!storedUser || !token) && user) {
        setUser(null);
      }
    };
    
    window.addEventListener("storage", syncCheck);
    return () => window.removeEventListener("storage", syncCheck);
  }, [user]);

  const login = async ({ username, password }: LoginCredentials) => {
    const normalizedUsername = username.trim().toLowerCase();
    if (!normalizedUsername || !password) {
      return {
        success: false,
        message: "Enter your staff ID/email and password.",
      };
    }

    try {
      const response = await loginApi({
        username: normalizedUsername,
        password: password,
      }).unwrap();

      const matchedUser = response;
      if (!matchedUser || !isUserRole(matchedUser.staff_type)) {
        return {
          success: false,
          message: "Incorrect staff ID/email or password.",
        };
      }

      const nextUser: AuthUser = {
        staff_id: matchedUser.staff_id,
        staff_type: matchedUser.staff_type,
        email: matchedUser.email,
        firstname: matchedUser.firstname ?? "",
        lastname: matchedUser.lastname ?? "",
      };

      setUser(nextUser);
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
      
      if (response.token) {
        window.localStorage.setItem("token", response.token);
      }
      
      // Fire and forget audit log
      createAuditLog({
        Action: "LOGIN",
        PerformedBy: nextUser.staff_id,
        TableName: "Staff",
        RecordId: nextUser.staff_id,
        NewData: JSON.stringify({ email: nextUser.email, role: nextUser.staff_type })
      });

      return { success: true, role: nextUser.staff_type };
    } catch (error) {
      console.error("Login connection error:", error);
      return {
        success: false,
        message: "Unable to connect to the login database.",
      };
    }
  };

  const logout = () => {
    if (user) {
      createAuditLog({
        Action: "LOGOUT",
        PerformedBy: user.staff_id,
        TableName: "Staff",
        RecordId: user.staff_id
      });
    }
    setUser(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem("token");
    // Clear any other diagnostic or temporary session items
    window.sessionStorage.clear();
  };

  const switchRole = (role: UserRole) => {
    if (!user) {
      return;
    }

    const nextUser: AuthUser = {
      ...user,
      staff_type: role,
    };

    setUser(nextUser);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
  };

  const updateUserProfile = (profile: Partial<Pick<AuthUser, "firstname" | "lastname">>) => {
    if (!user) {
      return;
    }

    const nextUser: AuthUser = {
      ...user,
      firstname: profile.firstname ?? user.firstname,
      lastname: profile.lastname ?? user.lastname,
    };

    setUser(nextUser);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
      switchRole,
      updateUserProfile,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
