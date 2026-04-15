import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useStaffInformationData, useStaffsData } from "./data/erpStore";

export type UserRole = "admin" | "cashier" | "inventory_manager";

export const roleDefaultRoute: Record<UserRole, string> = {
  admin: "/",
  cashier: "/pos",
  inventory_manager: "/inventory",
};

export const roleAllowedRoutes: Record<UserRole, string[]> = {
  admin: ["/", "/transactions", "/inventory", "/suppliers", "/finance", "/users"],
  cashier: ["/pos", "/transactions"],
  inventory_manager: ["/inventory", "/suppliers"],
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
  login: (credentials: LoginCredentials) => {
    success: boolean;
    message?: string;
    role?: UserRole;
  };
  logout: () => void;
  switchRole: (role: UserRole) => void;
};

const AUTH_STORAGE_KEY = "hardware-erp-auth";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isUserRole(value: unknown): value is UserRole {
  return value === "admin" || value === "cashier" || value === "inventory_manager";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [staffs] = useStaffsData();
  const [staffInformation] = useStaffInformationData();

  useEffect(() => {
    const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedUser) {
      return;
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
        setUser({
          staff_id: parsedUser.staff_id,
          staff_type: parsedUser.staff_type,
          email: parsedUser.email,
          firstname: parsedUser.firstname,
          lastname: parsedUser.lastname,
        });
        return;
      }

      if (isUserRole(parsedUser.role)) {
        const matchedStaff = staffs.find(
          (staff) =>
            staff.staff_type === parsedUser.role &&
            (staff.email === parsedUser.email || staff.staff_id === parsedUser.username),
        ) ?? staffs.find((staff) => staff.staff_type === parsedUser.role);
        const matchedInfo = staffInformation.find((entry) => entry.staff_id === matchedStaff?.staff_id);

        if (matchedStaff && matchedInfo) {
          const migratedUser: AuthUser = {
            staff_id: matchedStaff.staff_id,
            staff_type: matchedStaff.staff_type,
            email: matchedStaff.email,
            firstname: matchedInfo.firstname,
            lastname: matchedInfo.lastname,
          };
          setUser(migratedUser);
          window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(migratedUser));
          return;
        }
      }

      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [staffInformation, staffs]);

  const login = ({ username, password }: LoginCredentials) => {
    const normalizedUsername = username.trim().toLowerCase();
    const expectedStaff = staffs.find(
      (candidate) => candidate.email.toLowerCase() === normalizedUsername || candidate.staff_id.toLowerCase() === normalizedUsername,
    );
    const expectedInfo = staffInformation.find((entry) => entry.staff_id === expectedStaff?.staff_id);

    if (!expectedStaff || !expectedInfo || password !== expectedStaff.password) {
      return {
        success: false,
        message: "Incorrect staff ID/email or password.",
      };
    }

    const nextUser: AuthUser = {
      staff_id: expectedStaff.staff_id,
      staff_type: expectedStaff.staff_type,
      email: expectedStaff.email,
      firstname: expectedInfo.firstname,
      lastname: expectedInfo.lastname,
    };

    setUser(nextUser);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    return { success: true, role: nextUser.staff_type };
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const switchRole = (role: UserRole) => {
    if (!user) {
      return;
    }

    const roleProfile = staffs.find((entry) => entry.staff_type === role);
    const roleInfo = staffInformation.find((entry) => entry.staff_id === roleProfile?.staff_id);
    if (!roleProfile || !roleInfo) {
      return;
    }
    const nextUser: AuthUser = {
      staff_id: roleProfile.staff_id,
      staff_type: roleProfile.staff_type,
      email: roleProfile.email,
      firstname: roleInfo.firstname,
      lastname: roleInfo.lastname,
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
    [staffInformation, staffs, user],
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
    username: "admin@toolhub.com",
    password: "Admin123!",
  },
  cashier: {
    username: "cashier@toolhub.com",
    password: "Cashier123!",
  },
  inventory_manager: {
    username: "inventory@toolhub.com",
    password: "Inventory123!",
  },
};
