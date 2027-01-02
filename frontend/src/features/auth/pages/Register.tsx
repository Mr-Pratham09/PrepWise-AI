import type { ChangeEvent, MouseEvent, SubmitEvent } from "react";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

type RegisterErrors = {
    name: string;
    username: string;
    email: string;
    password: string;
};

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
        <main className="box-border flex min-h-screen w-full items-center justify-center bg-page px-5 py-5 font-sans text-text-primary min-[375px]:px-6 min-[425px]:px-7 md:px-5 md:py-7 lg:px-4 lg:py-6 xl:py-8">

            <div className="flex w-full min-w-0 max-w-68 flex-col gap-3 rounded-[1.25rem] border border-[rgba(230,237,243,0.12)] bg-card p-3 shadow-[0_0_0_1px_rgba(230,237,243,0.03),0_12px_35px_rgba(0,0,0,0.35),0_0_30px_rgba(255,45,120,0.07)] min-[375px]:max-w-74 min-[375px]:gap-3.5 min-[375px]:p-3.5 min-[425px]:max-w-80 min-[425px]:gap-4 min-[425px]:p-4 md:max-w-132 md:gap-5 md:p-7 lg:max-w-132 lg:gap-4 lg:p-6 xl:max-w-140 xl:gap-6 xl:p-8">

                <div className="flex flex-col gap-2">

                    <h1 className="m-0 text-center text-xl font-semibold leading-normal text-text-primary min-[375px]:text-2xl min-[425px]:text-2xl md:text-3xl xl:text-[1.8rem]">
                        Create Account
                    </h1>

                    <p className="m-0 text-center text-xs text-text-muted min-[375px]:text-xs min-[425px]:text-sm md:text-sm xl:text-sm">
                        Start your interview preparation journey.
                    </p>

                </div>

                <form
                    className="flex flex-col gap-3.5 min-[425px]:gap-4 md:grid md:grid-cols-2 md:gap-5 lg:gap-4 xl:gap-5"
                    onSubmit={handleSubmit}
                    noValidate
                >

                    <div className="flex min-w-0 flex-col gap-1.5 min-[425px]:gap-2">

                        <label
                            htmlFor="name"
                            className="text-xs font-medium text-text-primary min-[375px]:text-sm md:text-sm xl:text-[0.95rem]"
                        >
                            Full Name
                        </label>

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
                            className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-2 font-sans text-xs text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:text-sm min-[425px]:px-3.5 min-[425px]:py-2.5 md:text-sm xl:text-sm"
                        />

                        {errors.name && (
                            <span
                                className="mt-[-0.15rem] text-xs leading-[1.4] text-[#ff6b6b] md:text-sm"
                                id="name-error"
                                role="alert"
                            >
                                {errors.name}
                            </span>
                        )}

                    </div>

                    <div className="flex min-w-0 flex-col gap-1.5 min-[425px]:gap-2">

                        <label
                            htmlFor="username"
                            className="text-xs font-medium text-text-primary min-[375px]:text-sm md:text-sm xl:text-[0.95rem]"
                        >
                            Username
                        </label>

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
                            className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-2 font-sans text-xs text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:text-sm min-[425px]:px-3.5 min-[425px]:py-2.5 md:text-sm xl:text-sm"
                        />

                        {errors.username && (
                            <span
                                className="mt-[-0.15rem] text-xs leading-[1.4] text-[#ff6b6b] md:text-sm"
                                id="username-error"
                                role="alert"
                            >
                                {errors.username}
                            </span>
                        )}

                    </div>

                    <div className="flex min-w-0 flex-col gap-1.5 min-[425px]:gap-2">

                        <label
                            htmlFor="email"
                            className="text-xs font-medium text-text-primary min-[375px]:text-sm md:text-sm xl:text-[0.95rem]"
                        >
                            Email
                        </label>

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
                            className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-2 font-sans text-xs text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:text-sm min-[425px]:px-3.5 min-[425px]:py-2.5 md:text-sm xl:text-sm"
                        />

                        {errors.email && (
                            <span
                                className="mt-[-0.15rem] text-xs leading-[1.4] text-[#ff6b6b] md:text-sm"
                                id="email-error"
                                role="alert"
                            >
                                {errors.email}
                            </span>
                        )}

                    </div>

                    <div className="flex min-w-0 flex-col gap-1.5 min-[425px]:gap-2">

                        <label
                            htmlFor="password"
                            className="text-xs font-medium text-text-primary min-[375px]:text-sm md:text-sm xl:text-[0.95rem]"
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
                                placeholder="Create a password"
                                autoComplete="new-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password
                                        ? "password-error"
                                        : undefined
                                }
                                className="w-full rounded-xl border border-[rgba(230,237,243,0.28)] bg-transparent px-3 py-2 pr-12 font-sans text-xs text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-in-out placeholder:text-text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(255,45,120,0.12)] aria-invalid:border-[#ff6b6b] aria-invalid:focus:border-[#ff6b6b] aria-invalid:focus:shadow-[0_0_0_3px_rgba(255,107,107,0.12)] min-[375px]:text-sm min-[425px]:px-3.5 min-[425px]:py-2.5 md:text-sm xl:text-sm"
                            />

                            <button
                                type="button"
                                className="absolute top-1/2 right-3 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-1 leading-none text-[#aab2bf] transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent min-[425px]:right-3"
                                onClick={() => setShowPassword(prev => !prev)}
                                onMouseDown={(e: MouseEvent<HTMLButtonElement>) => e.preventDefault()}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                aria-pressed={showPassword}
                            >

                                {showPassword ? (
                                    // Eye-off icon
                                    <svg
                                        className="block h-4 w-4 shrink-0 md:h-5 md:w-5"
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
                                        className="block h-4 w-4 shrink-0 md:h-5 md:w-5"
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
                                className="mt-[-0.15rem] text-xs leading-[1.4] text-[#ff6b6b] md:text-sm"
                                id="password-error"
                                role="alert"
                            >
                                {errors.password}
                            </span>
                        )}

                    </div>

                    <button
                        type="submit"
                        className="col-span-full mt-1 w-full cursor-pointer rounded-xl border-0 bg-[linear-gradient(135deg,#ff2d78_0%,#f90059_100%)] px-4 py-2.5 text-sm font-sans font-semibold text-white transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-[0_5px_18px_rgba(255,45,120,0.25)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent-alt md:px-5 md:py-3 md:text-sm xl:px-6 xl:py-[0.85rem] xl:text-base"
                        disabled={actionLoading}
                    >
                        {actionLoading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                <p className="m-0 text-center text-xs text-text-muted min-[375px]:text-sm md:text-sm xl:text-[0.95rem]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-accent no-underline transition-colors duration-200 hover:text-accent-alt"
                    >
                        Login
                    </Link>
                </p>

            </div>

        </main>
    );
};

export default Register
