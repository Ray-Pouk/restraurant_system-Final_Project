
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
    const {
        isLoggedIn,
        isAdmin,
        loading,
        signup,
        login,
    } = useAuth();

    const location = useLocation();

    const redirectTo =
        location.state?.from || (isAdmin ? "/admin" : "/profile");

    const [mode, setMode] = useState("login");

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Wait for login check
    if (loading) {
        return <p className="muted">Checking login...</p>;
    }

    // Redirect signed-in users
    if (isLoggedIn) {
        return <Navigate to={redirectTo} replace />;
    }

    // Update form values
    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    // Submit login or signup
    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            const message =
                mode === "login"
                    ? await login(form.email, form.password)
                    : await signup(form);

            if (message) {
                setError(message);
            }

        } catch (error) {
            console.error("Login error:", error);
            setError("Something went wrong. Please try again.");

        } finally {
            setSubmitting(false);
        }
    }

    // Switch form mode
    function switchMode() {
        setMode((current) =>
            current === "login" ? "signup" : "login"
        );

        setError("");
    }

    const isLogin = mode === "login";

    return (
        <div className="auth-wrap">
            <p className="eyebrow">{isLogin ? "Welcome back" : "Join us"}</p>
            <h1 className="page-title">
                {isLogin ? "Log in" : "Create account"}
            </h1>
            <p className="page-subtitle">
                {isLogin
                    ? "Log in to see your orders and reservations."
                    : "Create an account to track orders and save your preferences."}
            </p>

            <form className="card auth-card" onSubmit={handleSubmit}>
                {!isLogin && (
                    <>
                        <label className="auth-field">
                            <span className="field-label">Full name</span>
                            <input
                                type="text"
                                name="name"
                                autoComplete="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="auth-field">
                            <span className="field-label">Phone number</span>
                            <input
                                type="tel"
                                name="phone"
                                autoComplete="tel"
                                value={form.phone}
                                onChange={handleChange}
                                required
                            />
                        </label>
                    </>
                )}

                <label className="auth-field">
                    <span className="field-label">Email address</span>
                    <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                </label>

                <label className="auth-field">
                    <span className="field-label">Password</span>
                    <input
                        type="password"
                        name="password"
                        autoComplete={isLogin ? "current-password" : "new-password"}
                        value={form.password}
                        onChange={handleChange}
                        required
                    />
                </label>

                {error && (
                    <p role="alert" className="auth-error">{error}</p>
                )}

                <button type="submit" className="btn-block" disabled={submitting}>
                    {submitting
                        ? "Please wait..."
                        : isLogin
                            ? "Log in"
                            : "Sign up"}
                </button>

                <p className="auth-switch">
                    {isLogin ? "No account yet? " : "Already have an account? "}
                    <button type="button" className="link-button" onClick={switchMode}>
                        {isLogin ? "Create one" : "Log in"}
                    </button>
                </p>
            </form>

            {isLogin && (
                <p className="muted small">
                    Demo admin: admin@restaurant.com / admin123
                </p>
            )}

            <p className="muted">
                You can also browse and order without an account.{" "}
                <Link to="/menu" className="link-underline">View the menu</Link>
            </p>
        </div>
    );
}

export default LoginPage;
