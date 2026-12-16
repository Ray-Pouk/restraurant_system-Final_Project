
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

// Create authentication context
const AuthContext = createContext(null);

// Default preferences
const defaultPreferences = {
    dietary: "None",
    favoriteCategory: "All",
};

// Backend API address
const API_URL = "http://localhost:5000/api/users";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login session
    useEffect(() => {
        async function checkLogin() {
            try {
                const response = await fetch(`${API_URL}/me`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    setUser(null);
                    return;
                }

                const data = await response.json();

                setUser({
                    ...data.user,
                    preferences:
                        data.user.preferences || defaultPreferences,
                });

            } catch (error) {
                console.error("Session error:", error);
                setUser(null);

            } finally {
                setLoading(false);
            }
        }

        checkLogin();
    }, []);

    // Register customer
    async function signup({ name, email, phone, password }) {
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    full_name: name,
                    email,
                    phone,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                return data.message;
            }

            setUser({
                ...data.user,
                preferences: data.user.preferences || defaultPreferences,
            });

            return null;

        } catch (error) {
            console.error("Signup error:", error);
            return "Unable to create account.";
        }
    }

    // Log in customer
    async function login(email, password) {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                return data.message;
            }

            await refreshUser();

            return null;

        } catch (error) {
            console.error("Login error:", error);
            return "Unable to log in.";
        }
    }

    // Refresh customer information
    async function refreshUser() {
        const response = await fetch(`${API_URL}/me`, {
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Unable to retrieve customer.");
        }

        const data = await response.json();

        setUser({
            ...data.user,
            preferences: data.user.preferences || defaultPreferences,
        });
    }

    // Log out customer
    async function logout() {
        try {
            const response = await fetch(`${API_URL}/logout`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            setUser(null);

        } catch (error) {
            console.error("Logout error:", error);
        }
    }

    // Update customer profile
    async function updateProfile(changes) {
        try {
            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    full_name: changes.name,
                    phone: changes.phone,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                return data.message;
            }

            setUser((current) => ({
                ...current,
                ...data.user,
            }));

            return null;

        } catch (error) {
            console.error("Profile error:", error);
            return "Unable to update profile.";
        }
    }

    // Update customer preferences
    async function updatePreferences(preferences) {
        try {
            const response = await fetch(`${API_URL}/preferences`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(preferences),
            });

            const data = await response.json();

            if (!response.ok) {
                return data.message;
            }

            setUser((current) => ({
                ...current,
                preferences: data.preferences,
            }));

            return null;

        } catch (error) {
            console.error("Preferences error:", error);
            return "Unable to save preferences.";
        }
    }

    // Share authentication functions
    const value = {
        user,
        loading,
        isLoggedIn: user !== null,
        isAdmin: user?.role === "admin",
        signup,
        login,
        logout,
        updateProfile,
        updatePreferences,
        refreshUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Access authentication context
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
