import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type UserRole = "admin" | "cashier" | "inventory_manager";

export const roleDefaultRoute: Record<UserRole, string> = {
  admin: "/",
  cashier: "/pos",
  inventory_manager: "/inventory",
};

export const roleAllowedRoutes: Record<UserRole, string[]> = {
  admin: ["/", "/transactions", "/inventory", "/suppliers", "/finance"],
  cashier: ["/pos", "/transactions"],
  inventory_manager: ["/inventory", "/suppliers"],
};

type AuthUser = {
  username: string;
  email: string;
  name: string;
  role: UserRole;
};

type LoginCredentials = {
  username: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => {
    success: boolean;
    message?: string;
    role?: UserRole;
  };
  logout: () => void;
  switchRole: (role: UserRole) => void;
};

const AUTH_STORAGE_KEY = "hardware-erp-auth";

const demoUsers: Record<UserRole, AuthUser & { password: string }> = {
  admin: {
    username: "admin",
    email: "admin@toolhub.com",
    name: "Miguel Santos",
    role: "admin",
    password: "Admin123!",
  },
  cashier: {
    username: "cashier",
    email: "cashier@toolhub.com",
    name: "Clara Reyes",
    role: "cashier",
    password: "Cashier123!",
  },
  inventory_manager: {
    username: "inventory",
    email: "inventory@toolhub.com",
    name: "Jasper Cruz",
    role: "inventory_manager",
    password: "Inventory123!",
  },
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedUser) {
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  const login = ({ username, password }: LoginCredentials) => {
    const normalizedUsername = username.trim().toLowerCase();
    const expectedUser = Object.values(demoUsers).find(
      (candidate) => candidate.username === normalizedUsername,
    );

    if (!expectedUser || password !== expectedUser.password) {
      return {
        success: false,
        message: "Incorrect username or password.",
      };
    }

    const nextUser: AuthUser = {
      username: expectedUser.username,
      email: expectedUser.email,
      name: expectedUser.name,
      role: expectedUser.role,
    };

    setUser(nextUser);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    return { success: true, role: nextUser.role };
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const switchRole = (role: UserRole) => {
    if (!user) {
      return;
    }

    const roleProfile = demoUsers[role];
    const nextUser: AuthUser = {
      username: roleProfile.username,
      email: roleProfile.email,
      name: roleProfile.name,
      role,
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

export const demoCredentials = {
  admin: {
    username: demoUsers.admin.username,
    password: demoUsers.admin.password,
  },
  cashier: {
    username: demoUsers.cashier.username,
    password: demoUsers.cashier.password,
  },
  inventory_manager: {
    username: demoUsers.inventory_manager.username,
    password: demoUsers.inventory_manager.password,
  },
};
