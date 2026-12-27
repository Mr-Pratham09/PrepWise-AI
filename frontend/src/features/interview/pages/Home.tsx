import { useState, useRef, useEffect } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import "../style/home.scss";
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
            const data = await generateReport({ jobDescription, selfDescription, resumeFile });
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
    }

    if (loading) {
        return <Loader message='Loading your dashboard...' />
    }

    if (isGeneratingReport) {
        return <Loader message="Generating your interview report..." />;
    }

    return (
        <div className='home-page'>

            {/* Page Header */}
            <header className='page-header'>
                <p className='home-welcome'>Welcome, {user?.name}!</p>
                <h1>Create Your Custom <span className='highlight'>Interview Plan</span></h1>
                <p className='page-description'>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </header>

            {/* Main Card */}
            <div className='interview-card'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...' or 'Marketing Manager requires expertise in SEO, campaign strategy, and brand management...' or 'Data Analyst requires proficiency in SQL, Excel, and data visualization...' or 'Sales Executive requires lead generation, client relationship management, and negotiation skills...`}
                            maxLength={5000}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Resume
                                <span className='badge badge--best'>Best Results</span>
                            </label>

                            {resumeFile ? (
                                <div
                                    className='dropzone dropzone--selected'
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleResumeDrop}
                                >
                                    <div className='resume-file-details'>

                                        <span className='dropzone__icon'>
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

                                        <div className='resume-file-info'>
                                            <p className='dropzone__title'>
                                                {resumeFile.name}
                                            </p>

                                            <p className='dropzone__subtitle'>
                                                {formatFileSize(resumeFile.size)}
                                                {" · "}
                                                {resumeFile.name.toLowerCase().endsWith(".pdf")
                                                    ? "PDF Document"
                                                    : "DOCX Document"}
                                            </p>
                                        </div>

                                    </div>

                                    <div className='resume-file-actions'>

                                        <div className='resume-file-buttons'>
                                            <label
                                                htmlFor='resume'
                                                className='resume-change-btn'
                                            >
                                                Change
                                            </label>

                                            <button
                                                type='button'
                                                className='resume-remove-btn'
                                                onClick={handleRemoveResume}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            ) : (
                                <label
                                    className='dropzone'
                                    htmlFor='resume'
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleResumeDrop}
                                >
                                    <span className='dropzone__icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="16 16 12 12 8 16" />
                                            <line x1="12" y1="12" x2="12" y2="21" />
                                            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                        </svg>
                                    </span>

                                    <p className='dropzone__title'>
                                        Click to upload or drag &amp; drop
                                    </p>

                                    <p className='dropzone__subtitle'>
                                        PDF or DOCX (Max 3MB)
                                    </p>
                                </label>
                            )}

                            <input
                                ref={resumeInputRef}
                                hidden
                                type='file'
                                id='resume'
                                name='resume'
                                accept='.pdf,.docx'
                                onChange={handleResumeChange}
                            />

                            {resumeError && (
                                <p className='resume-error' role='alert'>
                                    {resumeError}
                                </p>
                            )}

                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI-Powered Strategy Generation &bull; Typically under 2 min</span>
                    <button
                        onClick={handleGenerateReport}
                        disabled={isGeneratingReport}
                        aria-busy={isGeneratingReport}
                        className='generate-btn'>
                        <svg
                            height={"0.8rem"}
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
                <section className='recent-reports'>
                    <h2>My Recent Interview Plans</h2>
                    <ul className='reports-list'>
                        {reports.map(report => {
                            const mathScore = report.matchScore ?? 0;
                            return (
                                <li key={report._id} className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                    <h3>{report.title || 'Untitled Position'}</h3>
                                    <p className='report-meta'>Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                                    <p className={`match-score ${mathScore >= 80 ? 'score--high' : mathScore >= 60 ? 'score--mid' : 'score--low'}`}>Match Score: {report.matchScore}%</p>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>Help Center</a>
            </footer>
        </div>
    )
}

export default Home