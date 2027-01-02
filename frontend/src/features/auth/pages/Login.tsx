import type { ChangeEvent, SubmitEvent, MouseEvent } from "react";
import { useState, useEffect } from "react";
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
        <main className="box-border flex min-h-screen w-full items-center justify-center bg-page px-5 py-5 font-sans text-text-primary min-[375px]:px-6 min-[425px]:px-7 md:px-5 md:py-7 lg:px-4 lg:py-6 xl:py-8">

            <div className="flex w-full min-w-0 max-w-68 flex-col gap-3 rounded-[1.25rem] border border-[rgba(230,237,243,0.12)] bg-card p-3 shadow-[0_0_0_1px_rgba(230,237,243,0.03),0_12px_35px_rgba(0,0,0,0.35),0_0_30px_rgba(255,45,120,0.07)] min-[375px]:max-w-74 min-[375px]:gap-3.5 min-[375px]:p-3.5 min-[425px]:max-w-[20rem] min-[425px]:gap-4 min-[425px]:p-4 md:max-w-105 md:gap-5 md:p-7 lg:max-w-100 lg:gap-4 lg:p-6 xl:max-w-105 xl:gap-6 xl:p-8">

                <div className="flex flex-col gap-2">

                    <h1 className="m-0 text-center text-[1.35rem] font-semibold leading-[normal] text-text-primary min-[375px]:text-[1.5rem] min-[425px]:text-[1.6rem] md:text-[1.7rem] lg:text-[1.6rem] xl:text-[1.8rem]">
                        Welcome Back
                    </h1>

                    <p className="m-0 text-center text-[0.78rem] text-text-muted min-[375px]:text-[0.82rem] min-[425px]:text-[0.85rem] md:text-[0.875rem] lg:text-[0.85rem] xl:text-[0.9rem]">
                        Sign in to continue your interview preparation.
                    </p>

                </div>

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 md:gap-5 lg:gap-4 xl:gap-5">

                    {formError && (
                        <p className="form-error" role="alert">
                            {formError}
                        </p>
                    )}

                    <div className="flex flex-col gap-[0.4rem] min-[425px]:gap-2 md:gap-[0.55rem]">

                        <label
                            htmlFor="identifier"
                            className="text-[0.82rem] font-medium text-text-primary min-[375px]:text-[0.85rem] min-[425px]:text-[0.875rem] md:text-[0.9rem] lg:text-[0.875rem] xl:text-[0.95rem]"
                        >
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
                            className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-[0.6rem] font-sans text-[0.82rem] text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:px-[0.8rem] min-[375px]:text-[0.85rem] min-[425px]:px-[0.9rem] min-[425px]:py-2.5 md:text-[0.875rem] lg:text-[0.85rem] xl:px-[0.9rem] xl:py-[0.65rem] xl:text-[0.9rem]"
                        />

                        {errors.identifier && (
                            <span
                                id="identifier-error"
                                className="mt-[-0.15rem] text-[0.75rem] leading-[1.4] text-[#ff6b6b] md:text-[0.8rem]"
                                role="alert"
                            >
                                {errors.identifier}
                            </span>
                        )}

                    </div>

                    <div className="flex flex-col gap-[0.4rem] min-[425px]:gap-2 md:gap-[0.55rem]">

                        <label
                            htmlFor="password"
                            className="text-[0.82rem] font-medium text-text-primary min-[375px]:text-[0.85rem] min-[425px]:text-[0.875rem] md:text-[0.9rem] lg:text-[0.875rem] xl:text-[0.95rem]"
                        >
                            Password
                        </label>

                        <div className="relative w-full">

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
                                className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-[0.6rem] pr-12 font-sans text-[0.82rem] text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:px-[0.8rem] min-[375px]:text-[0.85rem] min-[425px]:px-[0.9rem] min-[425px]:py-2.5 md:text-[0.875rem] lg:text-[0.85rem] xl:px-[0.9rem] xl:py-[0.65rem] xl:text-[0.9rem]"
                            />

                            <button
                                type="button"
                                className="absolute top-1/2 right-3 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-1 leading-none text-[#aab2bf] transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent min-[425px]:right-[0.9rem]"
                                onClick={() => setShowPassword(prev => !prev)}
                                onMouseDown={(e: MouseEvent<HTMLButtonElement>) => e.preventDefault()}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >

                                {showPassword ? (
                                    // Eye-off icon
                                    <svg
                                        className="block h-4.5 w-4.5 shrink-0 md:h-5 md:w-5"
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
                                        className="block h-4.5 w-4.5 shrink-0 md:h-5 md:w-5"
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
                                className="mt-[-0.15rem] text-[0.75rem] leading-[1.4] text-[#ff6b6b] md:text-[0.8rem]"
                                role="alert"
                            >
                                {errors.password}
                            </span>
                        )}

                    </div>

                    <button
                        type="submit"
                        className="mt-1 w-full cursor-pointer rounded-xl border-0 bg-[linear-gradient(135deg,#ff2d78_0%,#f90059_100%)] px-4 py-[0.7rem] text-[0.9rem] font-sans font-semibold text-white transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-[0_5px_18px_rgba(255,45,120,0.25)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent-alt md:px-5 md:py-3 md:text-[0.95rem] lg:py-[0.7rem] lg:text-[0.9rem] xl:px-6 xl:py-[0.85rem] xl:text-base"
                        disabled={actionLoading}
                    >
                        {actionLoading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="m-0 text-center text-[0.82rem] text-text-muted min-[375px]:text-[0.85rem] min-[425px]:text-[0.9rem] md:text-[0.9rem] xl:text-[0.95rem]">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="font-semibold text-accent no-underline transition-colors duration-200 hover:text-accent-alt"
                    >
                        Register
                    </Link>
                </p>

            </div>

        </main>
    );
};

export default Login
