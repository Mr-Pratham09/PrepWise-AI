import { useState, useEffect } from 'react'
import '../style/interview.scss'
import { useInterview } from '../hooks/useInterview'
import { useParams, useNavigate } from 'react-router'
import Loader from '../../auth/components/Loader'
import { useAuth } from '../../auth/hooks/useAuth';
import type { TechnicalQuestion, BehavioralQuestion, PreparationPlanItem } from '../types/interview.types'


const NAV_ITEMS = [
    { id: 'technical', label: 'Technical Questions', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>) },
    { id: 'behavioral', label: 'Behavioral Questions', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>) },
    { id: 'roadmap', label: 'Road Map', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>) },
] as const;

type NavItemId = (typeof NAV_ITEMS)[number]["id"];

// ── Sub-components ────────────────────────────────────────────────────────────

type QuestionCardProps = {
    item: TechnicalQuestion | BehavioralQuestion;
    index: number;
};

const QuestionCard = ({ item, index }: QuestionCardProps) => {
    const [open, setOpen] = useState(false)
    return (
        <div className='q-card'>
            <div className='q-card__header' onClick={() => setOpen(o => !o)}>
                <span className='q-card__index'>Q{index + 1}</span>
                <p className='q-card__question'>{item.question}</p>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                </span>
            </div>
            {open && (
                <div className='q-card__body'>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--answer'>Model Answer</span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    )
}

type RoadMapDayProps = {
    day: PreparationPlanItem;
};

const RoadMapDay = ({ day }: RoadMapDayProps) => (
    <div className='roadmap-day'>
        <div className='roadmap-day__header'>
            <span className='roadmap-day__badge'>Day {day.day}</span>
            <h3 className='roadmap-day__focus'>{day.focus}</h3>
        </div>
        <ul className='roadmap-day__tasks'>
            {day.tasks.map((task, i) => (
                <li key={i}>
                    <span className='roadmap-day__bullet' />
                    {task}
                </li>
            ))}
        </ul>
    </div>
)

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {

    useEffect(() => {
        document.title = "Interview Plan | PrepWise-AI";
    }, []);

    const [activeNav, setActiveNav] = useState<NavItemId>('technical');
    const { report, loading, getResumePdf } = useInterview();
    const { handleLogout: logoutUser } = useAuth();
    const { interviewId } = useParams();

    const [resumeLoading, setResumeLoading] = useState(false);
    const [resumeUrl, setResumeUrl] = useState<string | null>(null);
    const [resumeError, setResumeError] = useState("");

    const navigate = useNavigate();
    const [logoutLoading, setLogoutLoading] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const handleLogoutClick = async (): Promise<void> => {
        if (logoutLoading) {
            return;
        }

        setLogoutLoading(true);
        setLogoutError("");

        try {
            const result = await logoutUser();

            if (!result.success) {
                setLogoutError(
                    result.message || "Logout failed. Please try again."
                );
                return;
            }

            navigate("/login", { replace: true });

        } catch (error: unknown) {
            console.error("Logout failed:", error);
            setLogoutError("Unable to logout. Please try again.");
        } finally {
            setLogoutLoading(false);
        }
    }

    const handleGenerateResume = async (): Promise<void> => {
        if (resumeLoading || resumeUrl) {
            return;
        }

        if (!interviewId) {
            setResumeError("Interview ID is missing.");
            return;
        }

        setResumeLoading(true);
        setResumeError("");

        try {
            const pdfBlob = await getResumePdf(interviewId);

            if (!pdfBlob || pdfBlob.size === 0) {
                throw new Error("Generated PDF is empty.");
            }

            const pdfURL = URL.createObjectURL(pdfBlob);
            setResumeUrl(pdfURL);

        } catch (error: unknown) {
            console.error("Resume Generation failed:", error);
            setResumeError("Unable to generate resume. Please try again later.");
        } finally {
            setResumeLoading(false);
        }
    }

    const handlePreviewResume = () => {
        if (!resumeUrl) {
            return;
        }

        window.open(resumeUrl, "_blank", "noopener, noreferrer");
    }

    const handleDownloadResume = () => {
        if (!resumeUrl) {
            return;
        }

        const link = document.createElement("a");

        link.href = resumeUrl;
        link.download = `Resume_${interviewId}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();
    }

    useEffect(() => {
        return () => {
            if (resumeUrl) {
                URL.revokeObjectURL(resumeUrl);
            }
        }
    }, [resumeUrl]);

    if (logoutLoading) {
        return <Loader message='Signing you out...' />
    }


    if (loading || !report) {
        return <Loader message='Preparing your interview report...' />
    }

    const matchScore = report.matchScore ?? 0;

    const scoreColor =
        matchScore >= 80 ? 'score--high' :
            matchScore >= 60 ? 'score--mid' : 'score--low'


    const scoreStatus =
        matchScore >= 80
            ? {
                text: "Strong match for this role",
                level: "high"
            }
            : matchScore >= 60
                ? {
                    text: "Moderate match — some skills need improvement",
                    level: "mid"
                }
                : {
                    text: "Low match — significant skill gaps to address",
                    level: "low"
                };

    return (
        <div className='interview-page'>
            <div className='interview-layout'>

                {/* ── Left Nav ── */}
                <nav className='interview-nav'>
                    <div className="nav-content">
                        <p className='interview-nav__label'>Sections</p>
                        {NAV_ITEMS.map(item => (
                            <button
                                key={item.id}
                                className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                onClick={() => setActiveNav(item.id)}
                            >
                                <span className='interview-nav__icon'>{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <div className='resume-actions'>

                        {/* Preview Button - Visible only after PDF generation */}
                        {resumeUrl && (
                            <button
                                type="button"
                                onClick={handlePreviewResume}
                                className='button resume-preview-button'
                            >
                                <svg
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>

                                Preview Resume
                            </button>
                        )}

                        {/* Generate / Download Button */}
                        <button
                            type="button"
                            onClick={resumeUrl ? handleDownloadResume : handleGenerateResume}
                            disabled={resumeLoading}
                            aria-busy={resumeLoading}
                            className={`button primary-button resume-generate-button ${resumeLoading ? 'resume-generate-button--loading' : ''
                                }`}
                        >
                            {resumeLoading ? (
                                <>
                                    <span className='resume-spinner' />
                                    Generating...
                                </>
                            ) : resumeUrl ? (
                                <>
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{ marginRight: "0.5rem" }}
                                    >
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>

                                    Download Resume
                                </>
                            ) : (
                                <>
                                    <svg
                                        height={"0.8rem"}
                                        style={{ marginRight: "0.5rem" }}
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        <path d="M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2781 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 7.08552 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.996 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 18.5682 10.6144 17.7956Z" />
                                    </svg>

                                    Generate AI Resume
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            disabled={logoutLoading}
                            className="button logout-button"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            Logout
                        </button>

                        {logoutError && (
                            <p className="logout-error" role="alert">
                                {logoutError}
                            </p>
                        )}

                        {/* Error Message */}
                        {resumeError && (
                            <p className='resume-error' role="alert">
                                {resumeError}
                            </p>
                        )}

                    </div>
                </nav>

                <div className='interview-divider' />

                {/* ── Center Content ── */}
                <main className='interview-content'>
                    {activeNav === 'technical' && (
                        <section>
                            <div className='content-header'>
                                <h2>Technical Questions</h2>
                                <span className='content-header__count'>{report.technicalQuestions.length} questions</span>
                            </div>
                            <div className='q-list'>
                                {report.technicalQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'behavioral' && (
                        <section>
                            <div className='content-header'>
                                <h2>Behavioral Questions</h2>
                                <span className='content-header__count'>{report.behavioralQuestions.length} questions</span>
                            </div>
                            <div className='q-list'>
                                {report.behavioralQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'roadmap' && (
                        <section>
                            <div className='content-header'>
                                <h2>Preparation Road Map</h2>
                                <span className='content-header__count'>{report.preparationPlan.length}-day plan</span>
                            </div>
                            <div className='roadmap-list'>
                                {report.preparationPlan.map((day) => (
                                    <RoadMapDay key={day.day} day={day} />
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                <div className='interview-divider' />

                {/* ── Right Sidebar ── */}
                <aside className='interview-sidebar'>

                    {/* Match Score */}
                    <div className='match-score'>
                        <p className='match-score__label'>Match Score</p>
                        <div className={`match-score__ring ${scoreColor}`}>
                            <span className='match-score__value'>{matchScore}</span>
                            <span className='match-score__pct'>%</span>
                        </div>
                        <p className={`match-score__sub match-score__sub--${scoreStatus.level}`}>
                            {scoreStatus.text}
                        </p>
                    </div>

                    <div className='sidebar-divider' />

                    {/* Skill Gaps */}
                    <div className='skill-gaps'>
                        <p className='skill-gaps__label'>Skill Gaps</p>
                        <div className='skill-gaps__list'>
                            {report.skillGaps.map((gap, i) => (
                                <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                    {gap.skills}
                                </span>
                            ))}
                        </div>
                    </div>

                </aside>
            </div>
        </div>
    )
}

export default Interview