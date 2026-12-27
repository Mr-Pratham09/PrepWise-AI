import type { ChangeEvent, MouseEvent, SubmitEvent } from "react";
import { useState, useEffect } from "react";
import "../auth.form.scss";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

type RegisterErrors = {
    name: string;
    username: string;
    email: string;
    password: string;
}

const Register = () => {

    useEffect(() => {
        document.title = "Register | PrepWise-AI";
    }, []);

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState<RegisterErrors>({
        name: "",
        username: "",
        email: "",
        password: ""
    });

    const { actionLoading, handleRegister } = useAuth();
    const [showPassword, setShowPassword] = useState(false);


    const navigate = useNavigate();


    const validateName = (value: string): string => {
        if (!value.trim()) {
            return "Full name is required";
        }

        return "";
    };


    const validateUsername = (value: string): string => {
        if (!value.trim()) {
            return "Username is required";
        }

        return "";
    };


    const validateEmail = (value: string): string => {
        const trimmedValue = value.trim();

        if (!trimmedValue) {
            return "Email is required";
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(trimmedValue)) {
            return "Please enter a valid email address";
        }

        return "";
    };


    const validatePassword = (value: string): string => {
        if (!value.trim()) {
            return "Password is required";
        }

        return "";
    };


    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (actionLoading) {
            return;
        }

        const validationErrors = {
            name: validateName(name),
            username: validateUsername(username),
            email: validateEmail(email),
            password: validatePassword(password)
        };

        setErrors(validationErrors);

        const hasErrors = Object.values(validationErrors).some(
            (error) => error !== ""
        );

        if (hasErrors) return;

        const result = await handleRegister({
            name,
            username,
            email,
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
    };


    const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        setName(value);

        if (errors.name) {
            setErrors((prev) => ({
                ...prev,
                name: validateName(value)
            }));
        }
    };

    const handleUsernameChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        setUsername(value);

        if (errors.username) {
            setErrors((prev) => ({
                ...prev,
                username: validateUsername(value)
            }));
        }
    };

    const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        setEmail(value);

        if (errors.email) {
            setErrors((prev) => ({
                ...prev,
                email: validateEmail(value)
            }));
        }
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
    };

    return (
        <main>
            <div className="form-container register-container">

                <div className="form-heading">
                    <h1>Create Account</h1>
                    <p>Start your interview preparation journey.</p>
                </div>

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                    noValidate
                >

                    <div className="input-groups">
                        <label htmlFor="name">Full Name</label>

                        <input
                            onChange={handleNameChange}
                            value={name}
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter your full name"
                            autoComplete="name"
                            required
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby="name-error"
                        />

                        {errors.name && (
                            <span
                                className="field-error"
                                id="name-error"
                                role="alert"
                            >
                                {errors.name}
                            </span>
                        )}
                    </div>

                    <div className="input-groups">
                        <label htmlFor="username">Username</label>

                        <input
                            onChange={handleUsernameChange}
                            value={username}
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Choose a username"
                            autoComplete="username"
                            required
                            aria-invalid={Boolean(errors.username)}
                            aria-describedby="username-error"
                        />

                        {errors.username && (
                            <span
                                className="field-error"
                                id="username-error"
                                role="alert"
                            >
                                {errors.username}
                            </span>
                        )}
                    </div>

                    <div className="input-groups">
                        <label htmlFor="email">Email</label>

                        <input
                            onChange={handleEmailChange}
                            value={email}
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email address"
                            autoComplete="email"
                            required
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby="email-error"
                        />

                        {errors.email && (
                            <span
                                className="field-error"
                                id="email-error"
                                role="alert"
                            >
                                {errors.email}
                            </span>
                        )}
                    </div>

                    <div className="input-groups">
                        <label htmlFor="password">Password</label>

                        <div className="password-field">
                            <input
                                onChange={handlePasswordChange}
                                value={password}
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                placeholder="Create a password"
                                autoComplete="new-password"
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
                                className="field-error"
                                id="password-error"
                                role="alert"
                            >
                                {errors.password}
                            </span>
                        )}
                    </div>

                    <button type="submit" className="button primary-button" disabled={actionLoading}>
                        {actionLoading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>

            </div>
        </main>
    );
};

export default Register