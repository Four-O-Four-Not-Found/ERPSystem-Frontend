import {
	createContext,
	ReactNode,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	staffApi,
	useRefreshMutation,
	useLogoutMutation,
} from "../features/users/api/staffApi";
import { auditApi } from "../features/audit/api/auditApi";
import { setMemoryToken } from "../core/api/baseApi";

import { UserRole, roleDefaultRoute, roleAllowedRoutes } from "./authConstants";
export type { UserRole };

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
	isInitialized: boolean;
	login: (credentials: LoginCredentials) => Promise<{
		success: boolean;
		message?: string;
		role?: UserRole;
	}>;
	logout: () => void;
	switchRole: (role: UserRole) => void;
	updateUserProfile: (
		profile: Partial<Pick<AuthUser, "firstname" | "lastname">>,
	) => void;
};

const AUTH_STORAGE_KEY = "waresense-auth";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeRole(value: unknown): UserRole | null {
	if (typeof value !== "string") return null;
	const normalized = value.trim().toLowerCase();
	if (isUserRole(normalized)) return normalized;
	if (normalized === "driver") return "logistics";
	return null;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
	try {
		const parts = token.split(".");
		if (parts.length < 2) return null;
		const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
		const decoded = window.atob(padded);
		return JSON.parse(decoded) as Record<string, unknown>;
	} catch {
		return null;
	}
}

function isUserRole(value: unknown): value is UserRole {
	return (
		value === "admin" ||
		value === "cashier" ||
		value === "inventory_manager" ||
		value === "logistics"
	);
}

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<AuthUser | null>(() => {
		const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
		if (!storedUser) return null;

		try {
			const parsedUser = JSON.parse(storedUser) as Partial<AuthUser> &
				LegacyAuthUser;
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
		}
		return null;
	});

	const [isInitialized, setIsInitialized] = useState(false);
	const [createAuditLog] = auditApi.useCreateAuditLogMutation();
	const [loginApi] = staffApi.useLoginMutation();
	const [refreshApi] = useRefreshMutation();
	const [logoutApi] = useLogoutMutation();

	// Silent Refresh on Mount
	useEffect(() => {
		const initAuth = async () => {
			const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
			if (storedUser) {
				try {
					// We have a session in storage, try to re-validate it
					await refreshApi().unwrap();
					// Success: setMemoryToken is handled in the staffApi / baseApi logic 
					// or explicitly here if needed. 
					// Note: Our refreshApi returns { token }, which setMemoryToken uses.
				} catch (err: any) {
					// Only log out if it's a definitive authentication failure (401/403)
					// If it's a network error (status 0 or 500), we might want to keep the user 
					// and let the next request retry or show a connection error.
					if (err?.status === 401 || err?.status === 403) {
						setUser(null);
						window.localStorage.removeItem(AUTH_STORAGE_KEY);
					}
				}
			}
			setIsInitialized(true);
		};

		initAuth();
	}, [refreshApi]);

	useEffect(() => {
		const syncCheck = () => {
			const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
			if (!storedUser && user) {
				setUser(null);
				setMemoryToken(null);
			}
		};

		const handleSessionExpired = () => {
			alert("Your session has expired. Please log in again to continue.");
			setUser(null);
			setMemoryToken(null);
		};

		window.addEventListener("storage", syncCheck);
		window.addEventListener("auth:session-expired", handleSessionExpired);
		return () => {
			window.removeEventListener("storage", syncCheck);
			window.removeEventListener("auth:session-expired", handleSessionExpired);
		};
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

			// Casing safety: check for both token and Token
			const bearerToken = response.token || response.Token;

			if (!bearerToken) {
				console.error(
					"Login session failure: No token returned in response",
					response,
				);
				return {
					success: false,
					message: "Session initialization failed. Contact IT.",
				};
			}

			const matchedUser =
				response && isUserRole(response.staff_type)
					? response
					: null;

			const tokenPayload = decodeJwtPayload(bearerToken);
			const decodedRole =
				normalizeRole(tokenPayload?.role) ??
				normalizeRole(tokenPayload?.staff_type);
			const decodedId = String(
				tokenPayload?.nameid ??
					tokenPayload?.staff_id ??
					tokenPayload?.sub ??
					normalizedUsername,
			);
			const decodedEmail =
				typeof tokenPayload?.email === "string" ? tokenPayload.email : "";
			const decodedName =
				typeof tokenPayload?.unique_name === "string"
					? tokenPayload.unique_name
					: typeof tokenPayload?.name === "string"
						? tokenPayload.name
						: normalizedUsername;

			const resolvedRole =
				(matchedUser ? normalizeRole(matchedUser.staff_type) : null) ??
				decodedRole;

			if (!resolvedRole) {
				console.error(
					"Login mapping failure: No user or invalid role",
					response,
				);
				return {
					success: false,
					message: "Incorrect staff ID/email or password.",
				};
			}

			const nextUser: AuthUser = {
				staff_id: matchedUser?.staff_id ?? decodedId,
				staff_type: resolvedRole,
				email: matchedUser?.email ?? decodedEmail,
				firstname:
					matchedUser?.firstname ??
					decodedName,
				lastname: matchedUser?.lastname ?? "",
			};

			setMemoryToken(bearerToken);
			setUser(nextUser);
			window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));

			console.log(
				`Login successful: Session established for ${nextUser.staff_id}`,
			);

			// Fire and forget audit log safely in the background
			// Wrap in try-catch to ensure that even if audit logging fails (e.g., 401 on legacy token),
			// the user is NOT kicked out of their successful session.
			try {
				await createAuditLog({
					action: "LOGIN",
					performed_by: nextUser.staff_id,
					table_name: "Staff",
					record_id: nextUser.staff_id,
					new_data: JSON.stringify({
						email: nextUser.email,
						role: nextUser.staff_type,
					}),
				}).unwrap();
			} catch (auditError) {
				console.warn(
					"Non-blocking audit log failure during login:",
					auditError,
				);
			}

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
				action: "LOGOUT",
				performed_by: user.staff_id,
				table_name: "Staff",
				record_id: user.staff_id,
			});
			// Inform the server to clear secure cookies
			logoutApi().catch((err) =>
				console.warn("Server-side logout failed:", err),
			);
		}
		setUser(null);
		setMemoryToken(null);
		window.localStorage.removeItem(AUTH_STORAGE_KEY);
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

	const updateUserProfile = (
		profile: Partial<Pick<AuthUser, "firstname" | "lastname">>,
	) => {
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
			isAuthenticated: Boolean(user && isInitialized), // Only authenticated if handshake finished
			isInitialized,
			login,
			logout,
			switchRole,
			updateUserProfile,
		}),
		[user, isInitialized],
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
