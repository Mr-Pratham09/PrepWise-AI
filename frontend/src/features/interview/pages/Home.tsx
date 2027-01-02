import { useState, useRef, useEffect } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { useInterview } from '../hooks/useInterview';
import { useNavigate } from 'react-router';
import Loader from '../../auth/components/Loader';
import { useAuth } from '../../auth/hooks/useAuth';

const Home = () => {

    useEffect(() => {
        document.title = "PrepWise-AI";
    }, []);

    const { loading, generateReport, reports } = useInterview();
    const { user } = useAuth();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeError, setResumeError] = useState("");
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    const resumeInputRef = useRef<HTMLInputElement | null>(null);

    const navigate = useNavigate();

    const MAX_FILE_SIZE = 3 * 1024 * 1024;

    const handleResumeSelection = (file: File | undefined) => {
        if (!file) return;

        const isValidType = /\.(pdf|docx)$/i.test(file.name);

        if (!isValidType) {
            setResumeFile(null);
            setResumeError("Only PDF and DOCX files are allowed.");

            if (resumeInputRef.current) {
                resumeInputRef.current.value = "";
            }

            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setResumeFile(null);
            setResumeError("File size must not exceed 3MB.");

            if (resumeInputRef.current) {
                resumeInputRef.current.value = "";
            }

            return;
        }

        setResumeFile(file);
        setResumeError("");
    };

    const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleResumeSelection(e.target.files?.[0]);
    };

    const handleResumeDrop = (e: DragEvent<HTMLElement>) => {
        e.preventDefault();
        handleResumeSelection(e.dataTransfer.files?.[0]);
    };

    const handleRemoveResume = () => {
        setResumeFile(null);
        setResumeError("");

        if (resumeInputRef.current) {
            resumeInputRef.current.value = "";
        }
    };

    const formatFileSize = (size: number): string => {
        if (size < 1024 * 1024) {
            return `${(size / 1024).toFixed(1)} KB`;
        }

        return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    };

    const handleGenerateReport = async () => {
        if (isGeneratingReport) {
            return;
        }

        setIsGeneratingReport(true);

        try {
            const data = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile
            });

            if (!data?._id) {
                console.log("Report generation failed");
                return;
            }

            navigate(`/interview/${data._id}`);

        } catch (error) {
            console.error("Report Generation failed:", error);
        } finally {
            setIsGeneratingReport(false);
        }
    };

    if (loading) {
        return <Loader message='Loading your dashboard...' />;
    }

    if (isGeneratingReport) {
        return <Loader message="Generating your interview report..." />;
    }

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-page px-4 py-8 font-sans text-text-primary md:gap-8 md:px-6 md:py-12">

            {/* Page Header */}
            <header className="w-full text-center">

                <p className="mb-2 text-xl font-semibold tracking-[0.02em] text-text-primary md:text-[1.8rem]">
                    Welcome, {user?.name}!
                </p>

                <h1 className="mb-2 text-2xl leading-normal font-bold text-text-primary md:text-[2.25rem]">
                    Create Your Custom{" "}
                    <span className="text-accent">Interview Plan</span>
                </h1>

                <p className="mx-auto max-w-120 text-sm leading-[1.6] text-text-muted md:text-[0.95rem]">
                    Let our AI analyze the job requirements and your unique
                    profile to build a winning strategy.
                </p>

            </header>

            {/* Main Card */}
            <div className="w-full max-w-225 overflow-hidden rounded-2xl border border-border bg-card">

                <div className="flex min-h-0 flex-col md:min-h-130 md:flex-row">

                    {/* Left Panel - Job Description */}
                    <div className="relative flex min-w-0 flex-col gap-4 p-4 md:flex-1 md:p-6">

                        <div className="mb-1 flex items-center gap-2">

                            <span className="flex items-center text-accent">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect
                                        x="2"
                                        y="7"
                                        width="20"
                                        height="14"
                                        rx="2"
                                        ry="2"
                                    />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </span>

                            <h2 className="flex-1 text-sm leading-normal font-semibold text-text-primary md:text-base">
                                Target Job Description
                            </h2>

                            <span className="rounded-[0.3rem] border border-[rgba(255,45,120,0.3)] bg-[rgba(255,45,120,0.15)] px-2 py-[0.15rem] text-[0.7rem] font-semibold tracking-[0.03em] text-badge-required uppercase">
                                Required
                            </span>

                        </div>

                        <textarea
                            value={jobDescription}
                            onChange={(e) => {
                                setJobDescription(e.target.value);
                            }}
                            className="h-64 w-full resize-none rounded-lg border border-border bg-input px-3 py-3 font-sans text-sm leading-normal text-text-primary outline-none transition-colors duration-200 placeholder:text-text-muted focus:border-accent md:h-auto md:flex-1 md:px-4 placeholder:text-xs md:placeholder:text-sm"
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...' or 'Marketing Manager requires expertise in SEO, campaign strategy, and brand management...' or 'Data Analyst requires proficiency in SQL, Excel, and data visualization...' or 'Sales Executive requires lead generation, client relationship management, and negotiation skills...'`}
                            maxLength={5000}
                        />

                        <div className="absolute right-5 bottom-7 text-xs text-text-muted md:right-8 md:bottom-9">
                            {jobDescription.length} / 5000 chars
                        </div>

                    </div>

                    {/* Vertical Divider */}
                    <div className="h-px w-full shrink-0 bg-border md:h-auto md:w-px" />

                    {/* Right Panel - Profile */}
                    <div className="flex min-w-0 flex-col gap-3 p-4 md:flex-1 md:p-6">

                        <div className="mb-1 flex items-center gap-2">

                            <span className="flex items-center text-accent">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>

                            <h2 className="flex-1 text-sm leading-normal font-semibold text-text-primary md:text-base">
                                Your Profile
                            </h2>

                        </div>

                        {/* Upload Resume */}
                        <div className="flex flex-col gap-2">

                            <label className="mb-1 flex flex-wrap items-center gap-2 text-sm font-medium text-text-primary">
                                Upload Resume

                                <span className="rounded-[0.3rem] border border-[rgba(255,45,120,0.3)] bg-[rgba(255,45,120,0.15)] px-2 py-[0.15rem] text-[0.7rem] font-semibold tracking-[0.03em] text-badge-best uppercase">
                                    Best Results
                                </span>
                            </label>

                            {resumeFile ? (

                                <div
                                    className="flex cursor-default flex-col gap-[0.35rem] rounded-[0.6rem] border-2 border-solid border-[rgba(63,185,80,0.5)] bg-[rgba(63,185,80,0.04)] p-4 text-left md:p-6"
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleResumeDrop}
                                >

                                    <div className="flex min-w-0 items-center gap-3">

                                        <span className="mb-1 shrink-0 text-accent">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="28"
                                                height="28"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <polyline points="14 2 14 8 20 8" />
                                            </svg>
                                        </span>

                                        <div className="flex min-w-0 flex-1 flex-col gap-[0.3rem]">

                                            <p className="m-0 wrap-anywhere text-sm leading-normal font-medium text-text-primary">
                                                {resumeFile.name}
                                            </p>

                                            <p className="m-0 text-xs leading-normal text-text-muted">
                                                {formatFileSize(resumeFile.size)}
                                                {" · "}
                                                {resumeFile.name.toLowerCase().endsWith(".pdf")
                                                    ? "PDF Document"
                                                    : "DOCX Document"}
                                            </p>

                                        </div>

                                    </div>

                                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-3">

                                        <div className="flex items-center gap-4">

                                            <label
                                                htmlFor="resume"
                                                className="cursor-pointer font-sans text-xs leading-normal font-medium text-accent"
                                            >
                                                Change
                                            </label>

                                            <button
                                                type="button"
                                                className="cursor-pointer border-0 bg-transparent p-0 font-sans text-xs leading-normal font-medium text-text-muted transition-colors duration-200 hover:text-[#ff6b6b]"
                                                onClick={handleRemoveResume}
                                            >
                                                Remove
                                            </button>

                                        </div>

                                    </div>

                                </div>

                            ) : (

                                <label
                                    className="flex cursor-pointer flex-col items-center justify-center gap-[0.35rem] rounded-[0.6rem] border-2 border-dashed border-border bg-input px-3 py-5 transition-[border-color,background-color] duration-200 hover:border-accent hover:bg-[rgba(255,45,120,0.05)] md:px-4 md:py-6"
                                    htmlFor="resume"
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleResumeDrop}
                                >

                                    <span className="mb-1 text-accent">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <polyline points="16 16 12 12 8 16" />
                                            <line x1="12" y1="12" x2="12" y2="21" />
                                            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                        </svg>
                                    </span>

                                    <p className="m-0 text-sm font-medium text-text-primary">
                                        Click to upload or drag &amp; drop
                                    </p>

                                    <p className="m-0 text-xs text-text-muted">
                                        PDF or DOCX (Max 3MB)
                                    </p>

                                </label>

                            )}

                            <input
                                ref={resumeInputRef}
                                hidden
                                type="file"
                                id="resume"
                                name="resume"
                                accept=".pdf,.docx"
                                onChange={handleResumeChange}
                            />

                            {resumeError && (
                                <p className="m-0 text-[0.8rem] text-[#ff6b6b]" role="alert">
                                    {resumeError}
                                </p>
                            )}

                        </div>

                        {/* OR Divider */}
                        <div className="flex items-center gap-3 text-xs text-text-muted">

                            <span className="h-px flex-1 bg-border" />

                            <span className="whitespace-nowrap">
                                OR
                            </span>

                            <span className="h-px flex-1 bg-border" />

                        </div>

                        {/* Quick Self-Description */}
                        <div className="flex flex-col gap-2">

                            <label
                                className="mb-1 flex items-center gap-2 text-sm font-medium text-text-primary"
                                htmlFor="selfDescription"
                            >
                                Quick Self-Description
                            </label>

                            <textarea
                                value={selfDescription}
                                onChange={(e) => {
                                    setSelfDescription(e.target.value);
                                }}
                                id="selfDescription"
                                name="selfDescription"
                                className="h-28 w-full resize-none rounded-lg border border-border bg-input px-3 py-3 font-sans text-sm leading-normal text-text-primary outline-none transition-colors duration-200 placeholder:text-text-muted focus:border-accent md:h-24 md:px-4 placeholder:text-xs md:placeholder:text-sm"
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />

                        </div>

                        {/* Info Box */}
                        <div className="flex items-start gap-[0.6rem] rounded-lg border border-info-border bg-info-bg px-3 py-3 md:px-4">

                            <span className="mt-px shrink-0 text-[#4a90e2]">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <line
                                        x1="12"
                                        y1="8"
                                        x2="12"
                                        y2="12"
                                        stroke="#1a1f27"
                                        strokeWidth="2"
                                    />
                                    <line
                                        x1="12"
                                        y1="16"
                                        x2="12.01"
                                        y2="16"
                                        stroke="#1a1f27"
                                        strokeWidth="2"
                                    />
                                </svg>
                            </span>

                            <p className="m-0 text-[0.8rem] leading-normal text-[#8ab4f8]">
                                Either a{" "}
                                <strong className="font-semibold text-text-primary">
                                    Resume
                                </strong>{" "}
                                or a{" "}
                                <strong className="font-semibold text-text-primary">
                                    Self Description
                                </strong>{" "}
                                is required to generate a personalized plan.
                            </p>

                        </div>

                    </div>

                </div>

                {/* Card Footer */}
                <div className="flex flex-col items-stretch gap-3 border-t border-border px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">

                    <span className="text-center text-xs text-text-muted md:text-left md:text-[0.8rem]">
                        AI-Powered Strategy Generation &bull; Typically under 2 min
                    </span>

                    <button
                        onClick={handleGenerateReport}
                        disabled={isGeneratingReport}
                        aria-busy={isGeneratingReport}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-[linear-gradient(135deg,#ff2d78_0%,#f90059_100%)] px-4 py-3 font-sans text-sm font-semibold text-white transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-[0_5px_18px_rgba(255,45,120,0.25)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent-alt disabled:cursor-wait md:w-auto md:px-6"
                    >
                        <svg
                            className="mt-1"
                            height="0.8rem"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path d="M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2781 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 7.08552 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.996 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 18.5682 10.6144 17.7956Z" />
                        </svg>

                        Generate My Interview Strategy
                    </button>

                </div>

            </div>

            {/* Recent Reports List */}
            {reports.length > 0 && (
                <section className="flex w-full min-w-0 max-w-225 flex-col gap-3">

                    <h2 className="m-0 text-xl leading-normal font-bold text-text-primary md:text-2xl">
                        My Recent Interview Plans
                    </h2>

                    <ul className="flex w-full max-w-full flex-col gap-3 pb-3 md:flex-row md:flex-nowrap md:overflow-x-auto md:gap-3 md:scrollbar-thin md:scroll-smooth md:[scrollbar-color:#454b59_transparent] md:[&::-webkit-scrollbar]:h-1.5 md:[&::-webkit-scrollbar-track]:bg-transparent md:[&::-webkit-scrollbar-thumb]:rounded-[10px] md:[&::-webkit-scrollbar-thumb]:bg-[#454b59] md:[&::-webkit-scrollbar-thumb:hover]:bg-text-muted">

                        {reports.map(report => {
                            const mathScore = report.matchScore ?? 0;

                            const scoreColor =
                                mathScore >= 80
                                    ? "text-severity-low"
                                    : mathScore >= 60
                                        ? "text-severity-medium"
                                        : "text-severity-high";

                            return (
                                <li
                                    key={report._id}
                                    className="flex w-full min-w-0 flex-none cursor-pointer flex-col gap-2 rounded-lg border border-border bg-card p-4 md:min-w-47.5 md:flex-[0_0_190px]"
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                >

                                    <h3 className="m-0 wrap-break-word text-base leading-normal font-bold text-text-primary md:text-[1.17em]">
                                        {report.title || 'Untitled Position'}
                                    </h3>

                                    <p className="m-0 text-sm leading-normal text-text-muted md:text-base">
                                        Generated on {new Date(report.createdAt).toLocaleDateString()}
                                    </p>

                                    <p className={`m-0 text-[0.8rem] leading-normal font-semibold ${scoreColor}`}>
                                        Match Score: {report.matchScore}%
                                    </p>

                                </li>
                            );
                        })}

                    </ul>

                </section>
            )}

            {/* Page Footer */}
            <footer className="flex flex-wrap justify-center gap-x-5 gap-y-2 md:gap-6">

                <a
                    href="#"
                    className="text-xs text-text-muted no-underline transition-colors duration-200 hover:text-text-primary md:text-[0.8rem]"
                >
                    Privacy Policy
                </a>

                <a
                    href="#"
                    className="text-xs text-text-muted no-underline transition-colors duration-200 hover:text-text-primary md:text-[0.8rem]"
                >
                    Terms of Service
                </a>

                <a
                    href="#"
                    className="text-xs text-text-muted no-underline transition-colors duration-200 hover:text-text-primary md:text-[0.8rem]"
                >
                    Help Center
                </a>

            </footer>

        </div>
    );
};

export default Home
