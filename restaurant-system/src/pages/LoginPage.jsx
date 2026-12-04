
import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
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
        location.state?.from || (isAdmin ? "/admin" : "/account");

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
        return <p>Checking login...</p>;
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

    return (
        <div>
            <h1>
                {mode === "login" ? "Log In" : "Create Account"}
            </h1>

            <form onSubmit={handleSubmit}>
                {mode === "signup" && (
                    <>
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="tel"
                            name="phone"
                            placeholder="Phone Number"
                            value={form.phone}
                            onChange={handleChange}
                            required
                        />
                    </>
                )}

                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                {error && (
                    <p role="alert">{error}</p>
                )}

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Please wait..."
                        : mode === "login"
                            ? "Log In"
                            : "Sign Up"}
                </button>
            </form>

            <p>
                {mode === "login"
                    ? "No account yet? "
                    : "Already have an account? "}

                <button type="button" onClick={switchMode}>
                    {mode === "login" ? "Create one" : "Log in"}
                </button>
            </p>

            {mode === "login" && (
                <p>
                    <small>
                        Demo admin: admin@restaurant.com / admin123
                    </small>
                </p>
            )}

            <p>
                You can also browse and order without an account.
            </p>
        </div>
    );
}

export default LoginPage;
