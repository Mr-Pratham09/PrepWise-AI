import type { ChangeEvent, SubmitEvent, MouseEvent } from "react";
import { useState, useEffect } from "react";
import "../auth.form.scss";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

type LoginErrors = {
    identifier: string;
    password: string;
};

const Login = () => {

    useEffect(() => {
        document.title = "Login | PrepWise-AI";
    }, []);

    const { actionLoading, handleLogin } = useAuth();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState<LoginErrors>({
        identifier: "",
        password: ""
    });

    const [formError, setFormError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const validateIdentifier = (value: string): string => {
        const trimmedValue = value.trim();

        if (!trimmedValue) {
            return "Email or username is required.";
        }

        if (trimmedValue.includes("@")) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(trimmedValue)) {
                return "Please enter a valid email address.";
            }
        }

        return "";
    };

    const validatePassword = (value: string): string => {
        if (!value.trim()) {
            return "Password is required.";
        }

        return "";
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (actionLoading) {
            return;
        }

        const validationErrors: LoginErrors = {
            identifier: validateIdentifier(identifier),
            password: validatePassword(password)
        };

        setErrors(validationErrors);
        setFormError("");

        const hasErrors = Object.values(validationErrors).some(
            (error) => error !== ""
        );

        if (hasErrors) return;

        const result = await handleLogin({
            identifier,
            password
        });

        if (result?.success) {
            navigate("/");
            return;
        }

        setErrors((prev) => ({
            ...prev,
            ...(result?.errors || {})
        }));

        setFormError(result?.message || "");
    };

    const handleIdentifierChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        setIdentifier(value);

        if (errors.identifier) {
            setErrors((prev) => ({
                ...prev,
                identifier: validateIdentifier(value)
            }));
        }

        setFormError("");
    };

    const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        setPassword(value);

        if (errors.password) {
            setErrors((prev) => ({
                ...prev,
                password: validatePassword(value)
            }));
        }

        setFormError("");
    };

    return (
        <main className="auth-page">
            <div className="form-container">

                <div className="form-heading">
                    <h1>Welcome Back</h1>
                    <p>Sign in to continue your interview preparation.</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>

                    {formError && (
                        <p className="form-error" role="alert">
                            {formError}
                        </p>
                    )}

                    <div className="input-groups">
                        <label htmlFor="identifier">
                            Email or Username
                        </label>

                        <input
                            onChange={handleIdentifierChange}
                            value={identifier}
                            type="text"
                            id="identifier"
                            name="identifier"
                            placeholder="Enter email or username"
                            autoComplete="username"
                            required
                            aria-invalid={Boolean(errors.identifier)}
                            aria-describedby={
                                errors.identifier
                                    ? "identifier-error"
                                    : undefined
                            }
                        />

                        {errors.identifier && (
                            <span
                                id="identifier-error"
                                className="field-error"
                                role="alert"
                            >
                                {errors.identifier}
                            </span>
                        )}
                    </div>

                    <div className="input-groups">
                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="password-field">
                            <input
                                onChange={handlePasswordChange}
                                value={password}
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Enter password"
                                autoComplete="current-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password
                                        ? "password-error"
                                        : undefined
                                }
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(prev => !prev)}
                                onMouseDown={(e: MouseEvent<HTMLButtonElement>) => e.preventDefault()}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >
                                {showPassword ? (
                                    // Eye-off icon
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M3 3l18 18" />
                                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                                        <path d="M9.88 5.09A10.94 10.94 0 0 1 12 4.8c5.4 0 9 7.2 9 7.2a13.6 13.6 0 0 1-2.1 2.9" />
                                        <path d="M6.61 6.61C4.14 8.28 3 12 3 12s3.6 7.2 9 7.2a9.8 9.8 0 0 0 4.39-1.01" />
                                    </svg>
                                ) : (
                                    // Eye icon
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M2 12s3.6-7.2 10-7.2S22 12 22 12s-3.6 7.2-10 7.2S2 12 2 12Z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>
                        </div>

                        {errors.password && (
                            <span
                                id="password-error"
                                className="field-error"
                                role="alert"
                            >
                                {errors.password}
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="button primary-button"
                        disabled={actionLoading}
                    >
                        {actionLoading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="auth-footer">
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>

            </div>
        </main>
    )
}

export default Login