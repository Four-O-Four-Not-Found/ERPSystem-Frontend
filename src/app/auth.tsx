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
import { clearStoredSession, setMemoryToken } from "../core/api/baseApi";
import { API_BASE_URL } from "../core/api/config";
import { useConfirm } from "./hooks/useConfirm";

import { UserRole, roleDefaultRoute, roleAllowedRoutes } from "./authConstants";
export type { UserRole };

export type AuthUser = {
	staff_id: string;
	username: string;
	login_identifier: string;
	staff_type: UserRole;
	email: string;
	firstname: string;
	lastname: string;
	phone_number?: string;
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
		profile: Partial<Pick<AuthUser, "firstname" | "lastname" | "phone_number">>,
	) => void;
};

const AUTH_STORAGE_KEY = "waresense-auth";
let hasLoggedNoSessionRestore = false;

function clearLocalAuthState() {
	clearStoredSession();
	window.localStorage.removeItem(AUTH_STORAGE_KEY);
	window.dispatchEvent(new Event("auth:changed"));
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeRole(value: unknown): UserRole | null {
	if (typeof value !== "string") return null;
	const normalized = value.trim().toLowerCase();
	if (isUserRole(normalized)) return normalized;
	if (normalized === "inventorymanager") return "inventory_manager";
	if (normalized === "warehouse_staff") return "inventory_manager";
	if (normalized === "driver") return "logistics";
	return null;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
	try {
		const parts = token.split(".");
		if (parts.length < 2) return null;
		const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const padded = base64.padEnd(
			base64.length + ((4 - (base64.length % 4)) % 4),
			"=",
		);
		const decoded = window.atob(padded);
		return JSON.parse(decoded) as Record<string, unknown>;
	} catch {
		return null;
	}
}

function isTokenExpired(token: string, skewSeconds = 30): boolean {
	const payload = decodeJwtPayload(token);
	const exp = payload?.exp;
	if (typeof exp !== "number") {
		return false;
	}

	const nowInSeconds = Math.floor(Date.now() / 1000);
	return exp <= nowInSeconds + skewSeconds;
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
					username: parsedUser.username || "",
					login_identifier: parsedUser.login_identifier || "",
					staff_type: parsedUser.staff_type,
					email: parsedUser.email,
					firstname: parsedUser.firstname,
					lastname: parsedUser.lastname,
					phone_number: parsedUser.phone_number,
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
	const confirm = useConfirm();
	useEffect(() => {
		const initAuth = async () => {
			const storedAccessToken = window.localStorage.getItem(
				"waresense-access-token",
			);
			const refreshToken = window.localStorage.getItem(
				"waresense-refresh-token",
			);
			const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);

			if (
				storedUser &&
				storedAccessToken &&
				!isTokenExpired(storedAccessToken)
			) {
				setMemoryToken(storedAccessToken);
				console.log("[Auth] Restored valid access token from local storage.");
			} else if (refreshToken && storedUser) {
				try {
					// Attempt bootstrap refresh to restore session
					const result = await fetch(`${API_BASE_URL}/auth/refresh`, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ refresh_token: refreshToken }),
					});

					if (result.ok) {
						const data = await result.json();
						const newToken =
							data.token ?? data.access_token ?? data.accessToken;

						if (newToken) {
							setMemoryToken(newToken);
							if (data.refresh_token ?? data.refreshToken) {
								window.localStorage.setItem(
									"waresense-refresh-token",
									data.refresh_token ?? data.refreshToken,
								);
							}
							console.log("[Auth] Bootstrap refresh success. Token synced.");
						} else {
							console.warn("[Auth] Bootstrap succeeded but no token returned.");
						}
					} else {
						if (result.status === 401) {
							console.info(
								"[Auth] Bootstrap refresh rejected expired session. Clearing stored auth state.",
							);
						} else {
							console.warn(
								"[Auth] Bootstrap refresh failed. Status:",
								result.status,
							);
						}
						clearLocalAuthState();
						setUser(null);
					}
				} catch (error) {
					console.error("[Auth] Bootstrap refresh network error:", error);
					if (!storedAccessToken || isTokenExpired(storedAccessToken)) {
						clearLocalAuthState();
						setUser(null);
					}
				}
			} else if (
				storedUser &&
				storedAccessToken &&
				isTokenExpired(storedAccessToken)
			) {
				console.info(
					"[Auth] Stored access token is expired and no refresh token is available.",
				);
				clearLocalAuthState();
				setUser(null);
			} else {
				if (!hasLoggedNoSessionRestore) {
					console.log("[Auth] No session found to restore.");
					hasLoggedNoSessionRestore = true;
				}
			}

			// Small delay to ensure memoryToken is flushed to baseApi state
			setTimeout(() => setIsInitialized(true), 10);
		};

		initAuth();
	}, []);

	useEffect(() => {
		const syncCheck = () => {
			const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
			if (!storedUser && user) {
				setUser(null);
				setMemoryToken(null);
			}
		};

		const handleSessionExpired = async () => {
			await confirm({
				title: "Session Expired",
				message: "Your session has expired. Please log in again to continue.",
				type: "warning",
				confirmText: "Log In Again",
			});
			setUser(null);
			clearLocalAuthState();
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

			const bearerToken =
				response.token ?? response.access_token ?? response.accessToken;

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

			const apiRole =
				normalizeRole(
					response.role ?? response.staff_type ?? response.user_role,
				) ?? normalizeRole(response.Role);
			const resolvedRole = apiRole ?? decodedRole;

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
				staff_id: String(
					response.user_id ?? 
					response.userId ?? 
					response.UserId ??
					response.staff_id ?? 
					decodedId,
				),
				username: String(response.username ?? response.Username ?? ""),
				login_identifier: String(response.login_identifier ?? response.LoginIdentifier ?? ""),
				staff_type: resolvedRole,
				email: String(response.email ?? response.Email ?? decodedEmail),
				firstname: String(
					response.firstname ??
						response.Firstname ??
						response.firstName ??
						response.FirstName ??
						response.username ??
						response.Username ??
						response.unique_name ??
						decodedName,
				),
				lastname: String(response.lastname ?? response.Lastname ?? response.lastName ?? response.LastName ?? ""),
				phone_number: String(response.phone_number ?? response.PhoneNumber ?? ""),
			};

			setMemoryToken(bearerToken);
			if (response.refresh_token ?? response.refreshToken) {
				window.localStorage.setItem(
					"waresense-refresh-token",
					response.refresh_token ?? response.refreshToken,
				);
			}
			setUser(nextUser);
			window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
			window.dispatchEvent(new Event("auth:changed"));

			console.log(
				`Login successful: Session established for ${nextUser.staff_id}`,
			);

			// Wrap in try-catch to ensure that even if audit logging fails (e.g., 401 on legacy token),
			// the user is NOT kicked out of their successful session.
			try {
				await createAuditLog({
					action: "LOGIN",
					userId: nextUser.staff_id,
					username: `${nextUser.firstname} ${nextUser.lastname}`.trim(),
					tableName: "Staff",
					modifiedData: JSON.stringify({
						email: nextUser.email,
						role: nextUser.staff_type,
					}),
					timestamp: new Date().toISOString(),
				}).unwrap();
			} catch (auditError) {
				console.warn(
					"Non-blocking audit log failure during login:",
					auditError,
				);
			}

			return { success: true, role: nextUser.staff_type };
		} catch (error: any) {
			console.error("Login connection error:", error);
			return {
				success: false,
				message:
					error?.data?.message ||
					error?.message ||
					"Unable to connect to the login database.",
			};
		}
	};

	const logout = () => {
		if (user) {
			createAuditLog({
				action: "LOGOUT",
				userId: user.staff_id,
				username: `${user.firstname} ${user.lastname}`.trim(),
				tableName: "Staff",
				modifiedData: JSON.stringify({
					email: user.email,
				}),
				timestamp: new Date().toISOString(),
			});
		}
		setUser(null);
		clearLocalAuthState();
		window.sessionStorage.clear();
		window.dispatchEvent(new Event("auth:changed"));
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
		window.dispatchEvent(new Event("auth:changed"));
	};

	const updateUserProfile = (
		profile: Partial<Pick<AuthUser, "firstname" | "lastname" | "phone_number">>,
	) => {
		if (!user) {
			return;
		}

		const nextUser: AuthUser = {
			...user,
			firstname: profile.firstname ?? user.firstname,
			lastname: profile.lastname ?? user.lastname,
			phone_number: profile.phone_number ?? user.phone_number,
		};

		setUser(nextUser);
		window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
		window.dispatchEvent(new Event("auth:changed"));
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
