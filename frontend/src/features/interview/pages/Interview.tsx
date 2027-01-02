import { useState, useEffect } from 'react'
import { useInterview } from '../hooks/useInterview'
import { useParams, useNavigate } from 'react-router'
import Loader from '../../auth/components/Loader'
import { useAuth } from '../../auth/hooks/useAuth'
import type { TechnicalQuestion, BehavioralQuestion, PreparationPlanItem } from '../types/interview.types'

const NAV_ITEMS = [
    {
        id: 'technical',
        label: 'Technical Questions',
        shortLabel: 'Technical',
        icon: (
            <svg className="h-3.5 w-3.5 min-[375px]:h-4 min-[375px]:w-4 xl:h-4 xl:w-4" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        )
    },
    {
        id: 'behavioral',
        label: 'Behavioral Questions',
        shortLabel: 'Behavioral',
        icon: (
            <svg className="h-4 w-4 min-[375px]:h-5 min-[375px]:w-5 xl:h-4 xl:w-4" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        )
    },
    {
        id: 'roadmap',
        label: 'Road Map',
        shortLabel: 'Road Map',
        icon: (
            <svg className="h-4 w-4 min-[375px]:h-5 min-[375px]:w-5 xl:h-4 xl:w-4" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        )
    },
] as const

type NavItemId = (typeof NAV_ITEMS)[number]["id"]

// ── Sub-components ────────────────────────────────────────────────────────────

type QuestionCardProps = {
    item: TechnicalQuestion | BehavioralQuestion
    index: number
}

const QuestionCard = ({ item, index }: QuestionCardProps) => {
    const [open, setOpen] = useState(false)

    return (
        <div className="overflow-hidden rounded-[0.6rem] border border-border bg-panel transition-colors duration-200 hover:border-[#3e4a60]">

            <div
                className="flex cursor-pointer select-none items-start gap-3 px-3 py-3 md:px-4 md:py-[0.9rem]"
                onClick={() => setOpen(o => !o)}
            >
                <span className="mt-0.5 shrink-0 rounded-[0.3rem] border border-[#ff2d78]/20 bg-[#ff2d78]/10 px-[0.4rem] py-[0.15rem] text-[0.7rem] font-bold text-[#ff2d78]">
                    Q{index + 1}
                </span>

                <p className="m-0 flex-1 text-[0.9rem] font-medium leading-normal text-text-primary">
                    {item.question}
                </p>

                <span
                    className={`mt-0.5 shrink-0 text-text-muted transition-transform duration-200 ${open ? 'rotate-180 text-[#ff2d78]' : ''}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </div>

            {open && (
                <div className="flex flex-col gap-3 border-t border-border px-4 pb-4 pt-3">

                    <div className="flex flex-col gap-[0.4rem]">
                        <span className="w-fit rounded-sm border border-[#a78bfa]/20 bg-[#a78bfa]/10 px-2 py-[0.15rem] text-[0.68rem] font-bold uppercase tracking-[0.06em] text-[#a78bfa]">
                            Intention
                        </span>

                        <p className="m-0 text-[0.835rem] leading-[1.6] text-[#a0a7af]">
                            {item.intention}
                        </p>
                    </div>

                    <div className="flex flex-col gap-[0.4rem]">
                        <span className="w-fit rounded-sm border border-severity-low/20 bg-severity-low/10 px-2 py-[0.15rem] text-[0.68rem] font-bold uppercase tracking-[0.06em] text-severity-low">
                            Model Answer
                        </span>

                        <p className="m-0 text-[0.835rem] leading-[1.6] text-[#a0a7af]">
                            {item.answer}
                        </p>
                    </div>

                </div>
            )}
        </div>
    )
}

type RoadMapDayProps = {
    day: PreparationPlanItem
}

const RoadMapDay = ({ day }: RoadMapDayProps) => (
    <div className="relative flex min-w-0 flex-col gap-2 py-3 pl-12 md:pl-14">

        {/* Timeline Dot */}
        <span className="absolute left-3 top-[1.05rem] h-3.5 w-3.5 rounded-full border-2 border-[#ff2d78] bg-card md:left-5.25" />

        <div className="flex min-w-0 items-start gap-2 md:gap-[0.6rem]">
            <span className="inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border border-[#ff2d78]/25 bg-[#ff2d78]/10 px-2 py-1 text-[0.65rem] font-bold leading-none text-[#ff2d78] md:text-[0.68rem] xl:text-[0.7rem]">
                Day {day.day}
            </span>

            <h3 className="m-0 min-w-0 flex-1 wrap-break-word text-sm font-semibold leading-snug text-text-primary xl:text-[0.95rem]">
                {day.focus}
            </h3>
        </div>

        <ul className="m-0 flex min-w-0 list-none flex-col gap-[0.35rem] p-0">
            {day.tasks.map((task, i) => (
                <li
                    key={i}
                    className="flex min-w-0 items-start gap-2 wrap-break-word text-[0.8rem] leading-relaxed text-[#969da6] xl:text-[0.845rem]"
                >
                    <span className="mt-2 h-1.25 w-1.25 shrink-0 rounded-full bg-text-muted" />
                    {task}
                </li>
            ))}
        </ul>

    </div>
)

// ── Main Component ────────────────────────────────────────────────────────────

const Interview = () => {

    useEffect(() => {
        document.title = "Interview Plan | PrepWise-AI"
    }, [])

    const [activeNav, setActiveNav] = useState<NavItemId>('technical')

    const { report, loading, getResumePdf } = useInterview()
    const { handleLogout: logoutUser } = useAuth()
    const { interviewId } = useParams()

    const [resumeLoading, setResumeLoading] = useState(false)
    const [resumeUrl, setResumeUrl] = useState<string | null>(null)
    const [resumeError, setResumeError] = useState("")

    const navigate = useNavigate()

    const [logoutLoading, setLogoutLoading] = useState(false)
    const [logoutError, setLogoutError] = useState("")

    const handleLogoutClick = async (): Promise<void> => {
        if (logoutLoading) {
            return
        }

        setLogoutLoading(true)
        setLogoutError("")

        try {
            const result = await logoutUser()

            if (!result.success) {
                setLogoutError(
                    result.message || "Logout failed. Please try again."
                )
                return
            }

            navigate("/login", { replace: true })

        } catch (error: unknown) {
            console.error("Logout failed:", error)
            setLogoutError("Unable to logout. Please try again.")
        } finally {
            setLogoutLoading(false)
        }
    }

    const handleGenerateResume = async (): Promise<void> => {
        if (resumeLoading || resumeUrl) {
            return
        }

        if (!interviewId) {
            setResumeError("Interview ID is missing.")
            return
        }

        setResumeLoading(true)
        setResumeError("")

        try {
            const pdfBlob = await getResumePdf(interviewId)

            if (!pdfBlob || pdfBlob.size === 0) {
                throw new Error("Generated PDF is empty.")
            }

            const pdfURL = URL.createObjectURL(pdfBlob)
            setResumeUrl(pdfURL)

        } catch (error: unknown) {
            console.error("Resume Generation failed:", error)
            setResumeError("Unable to generate resume. Please try again later.")
        } finally {
            setResumeLoading(false)
        }
    }

    const handlePreviewResume = () => {
        if (!resumeUrl) {
            return
        }

        window.open(resumeUrl, "_blank", "noopener, noreferrer")
    }

    const handleDownloadResume = () => {
        if (!resumeUrl) {
            return
        }

        const link = document.createElement("a")

        link.href = resumeUrl
        link.download = `Resume_${interviewId}.pdf`

        document.body.appendChild(link)
        link.click()
        link.remove()
    }

    useEffect(() => {
        return () => {
            if (resumeUrl) {
                URL.revokeObjectURL(resumeUrl)
            }
        }
    }, [resumeUrl])

    if (logoutLoading) {
        return <Loader message='Signing you out...' />
    }

    if (loading || !report) {
        return <Loader message='Preparing your interview report...' />
    }

    const matchScore = report.matchScore ?? 0

    const scoreColor =
        matchScore >= 80
            ? 'border-[#3fb950]'
            : matchScore >= 60
                ? 'border-[#f5a623]'
                : 'border-[#ff4d4d]'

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
                }

    // Severity-based skill badge styles
    const getSkillGapClasses = (severity: string): string => {
        switch (severity) {
            case 'high':
                return 'border-[#ff4d4d]/25 bg-[#ff4d4d]/10 text-[#ff4d4d]'

            case 'medium':
                return 'border-[#f5a623]/25 bg-[#f5a623]/10 text-[#f5a623]'

            case 'low':
                return 'border-[#3fb950]/25 bg-[#3fb950]/10 text-[#3fb950]'

            default:
                return 'border-border bg-panel text-text-muted'
        }
    }

    return (
        <div className="box-border flex min-h-screen w-full items-stretch bg-page p-3 font-sans text-text-primary md:p-4 xl:p-6">

            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 rounded-2xl border border-border bg-card xl:flex-row xl:justify-between xl:gap-0">

                {/* ── Left Nav ── */}

                <nav className="contents xl:flex xl:w-55 xl:shrink-0 xl:flex-col xl:justify-between xl:gap-1 xl:px-4 xl:py-7">

                    <div className="nav-content order-2 grid w-full grid-cols-3 gap-2 px-4 xl:order-0 xl:block xl:w-auto xl:px-0">
                        <p className="mb-6 hidden px-3 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-text-muted xl:block">
                            Sections
                        </p>

                        {NAV_ITEMS.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                className={`flex min-w-0 w-full mb-2 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-0 bg-transparent px-2 py-2 text-center font-sans text-[0.65rem] transition-colors duration-150 hover:bg-panel hover:text-text-primary md:flex-row md:gap-2 md:px-3 md:py-3 md:text-sm xl:justify-start xl:gap-[0.6rem] xl:px-3 xl:py-[0.65rem] xl:text-left ${activeNav === item.id
                                    ? 'bg-linear-to-br from-[#ff2d78] to-[#e6005f] text-white shadow-[0_5px_18px_rgba(255,45,120,0.2)]'
                                    : 'text-text-muted'
                                    }`}
                                onClick={() => setActiveNav(item.id)}
                            >
                                <span className="flex shrink-0 items-center">
                                    {item.icon}
                                </span>

                                <span className="min-[375px]:hidden whitespace-nowrap xl:hidden">{item.shortLabel}</span>
                                <span className="hidden min-[375px]:inline xl:hidden whitespace-nowrap">{item.label}</span>
                                <span className="hidden xl:inline whitespace-nowrap">{item.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="order-4 mt-0 flex w-full flex-col gap-[0.65rem] px-4 pb-4 xl:order-0 xl:mt-auto xl:px-0 xl:pb-0">

                        {/* Preview Button - Visible only after PDF generation */}

                        {resumeUrl && (
                            <button
                                type="button"
                                onClick={handlePreviewResume}
                                className="order-2 flex w-full items-center cursor-pointer justify-center gap-2 rounded-xl border border-white/15 bg-white/4 px-[0.2rem] py-4 text-inherit transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-[0_5px_18px_rgba(255,255,255,0.12)] active:scale-[0.98] xl:order-1"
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
                            className={`relative order-1 flex w-full items-center cursor-pointer justify-center rounded-xl bg-linear-to-br from-[#ff2d78] to-[#e6005f] px-[0.2rem] py-4 text-sm font-semibold text-white transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-[0_5px_18px_rgba(255,45,120,0.25)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-accent-alt disabled:cursor-wait disabled:opacity-100 xl:order-2 ${resumeLoading
                                ? 'animate-[resume-glow_1.6s_ease-in-out_infinite] motion-reduce:animate-none'
                                : ''
                                }`}
                        >
                            {resumeLoading ? (
                                <>
                                    <span className="mr-[0.55rem] inline-block h-[0.9rem] w-[0.9rem] animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none" />
                                    Generating...
                                </>
                            ) : resumeUrl ? (
                                <>
                                    <svg
                                        className="mr-2"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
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
                                        className="mr-2 mt-1"
                                        height={"0.8rem"}
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        <path d="M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2781 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 5.60881 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.996 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 10.277 10.6144 17.7956Z" />
                                    </svg>

                                    Generate AI Resume
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            disabled={logoutLoading}
                            className="order-3 flex w-full items-center cursor-pointer justify-center gap-2 rounded-xl border border-severity-high/20 bg-severity-high/6 px-4 py-[0.85rem] text-[#ff6b6b] transition-all duration-200 ease-in-out hover:scale-[1.02] hover:border-severity-high/40 hover:bg-severity-high/12 hover:shadow-[0_5px_18px_rgba(255,77,77,0.15)] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 xl:order-3"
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
                            <p className="order-5 m-0 text-center text-xs text-[#ff6b6b]" role="alert">
                                {logoutError}
                            </p>
                        )}

                        {/* Error Message */}

                        {resumeError && (
                            <p className="order-6 m-0 text-center text-xs text-[#ff6b6b]" role="alert">
                                {resumeError}
                            </p>
                        )}

                    </div>
                </nav>

                <div className="hidden w-px shrink-0 bg-border xl:block" />

                {/* ── Center Content ── */}

                <main className="order-3 max-h-none min-w-0 w-full flex-1 items-start overflow-visible px-4 pb-6 pt-5 [&::-webkit-scrollbar]:hidden md:px-6 md:pb-8 md:pt-6 xl:order-0 xl:max-h-[calc(100vh-3rem)] xl:overflow-y-auto xl:px-8 xl:pb-20 xl:pt-7">

                    {activeNav === 'technical' && (
                        <section className="min-h-full">
                            <div className="mb-6 flex flex-wrap items-baseline gap-3 border-b border-border pb-4">
                                <h2 className="m-0 text-base font-bold text-text-primary md:text-[1.1rem]">
                                    Technical Questions
                                </h2>

                                <span className="rounded-full border border-border bg-panel px-[0.6rem] py-[0.15rem] text-[0.8rem] text-text-muted">
                                    {report.technicalQuestions.length} questions
                                </span>
                            </div>

                            <div className="flex flex-col gap-3">
                                {report.technicalQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'behavioral' && (
                        <section className="min-h-full">
                            <div className="mb-6 flex flex-wrap items-baseline gap-3 border-b border-border pb-4">
                                <h2 className="m-0 text-base font-bold text-text-primary md:text-[1.1rem]">
                                    Behavioral Questions
                                </h2>

                                <span className="rounded-full border border-border bg-panel px-[0.6rem] py-[0.15rem] text-[0.8rem] text-text-muted">
                                    {report.behavioralQuestions.length} questions
                                </span>
                            </div>

                            <div className="flex flex-col gap-3">
                                {report.behavioralQuestions.map((q, i) => (
                                    <QuestionCard key={i} item={q} index={i} />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeNav === 'roadmap' && (
                        <section className="min-h-full">
                            <div className="mb-6 flex flex-wrap items-baseline gap-3 border-b border-border pb-4">
                                <h2 className="m-0 text-base font-bold text-text-primary md:text-[1.1rem]">
                                    Preparation Road Map
                                </h2>

                                <span className="rounded-full border border-border bg-panel px-[0.6rem] py-[0.15rem] text-[0.8rem] text-text-muted">
                                    {report.preparationPlan.length}-day plan
                                </span>
                            </div>

                            <div className="relative flex flex-col">

                                {/* Vertical Timeline Line */}

                                <div className="absolute bottom-0 left-5 top-0 w-0.5 rounded-sm bg-linear-to-b from-[#ff2d78] to-[#ff2d78]/10 md:left-7" />

                                {report.preparationPlan.map((day) => (
                                    <RoadMapDay key={day.day} day={day} />
                                ))}
                            </div>
                        </section>
                    )}

                </main>

                <div className="hidden w-px shrink-0 bg-border xl:block" />

                {/* ── Right Sidebar ── */}

                <aside className="order-1 flex w-full shrink-0 flex-col gap-5 rounded-xl border border-border bg-panel/30 px-4 py-5 md:flex-row md:items-stretch md:gap-4 xl:order-0 xl:w-60 xl:flex-col xl:rounded-none xl:border-0 xl:bg-transparent xl:px-5 xl:py-7">

                    {/* Match Score */}

                    <div className="flex flex-col items-center gap-[0.6rem] md:w-2/5 md:flex-none md:border-r md:border-border md:pr-4 xl:w-auto xl:border-0 xl:pr-0">

                        <p className="m-0 w-full self-start text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-text-muted">
                            Match Score
                        </p>

                        <div className={`flex h-22.5 w-22.5 flex-col items-center justify-center rounded-full border-4 ${scoreColor}`}>
                            <span className="text-[1.6rem] font-extrabold leading-none text-text-primary">
                                {matchScore}
                            </span>

                            <span className="-mt-0.5 text-[0.75rem] text-text-muted">
                                %
                            </span>
                        </div>

                        <p
                            className={`m-0 text-center text-[0.75rem] ${scoreStatus.level === 'high'
                                ? 'text-severity-low'
                                : scoreStatus.level === 'mid'
                                    ? 'text-severity-medium'
                                    : 'text-severity-high'
                                }`}
                        >
                            {scoreStatus.text}
                        </p>

                    </div>

                    <div className="h-px w-full bg-border md:hidden xl:block" />

                    {/* Skill Gaps */}

                    <div className="flex min-w-0 flex-col gap-3 md:flex-1 md:pl-1 xl:flex-none xl:pl-0">

                        <p className="m-0 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-text-muted">
                            Skill Gaps
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {report.skillGaps.map((gap, i) => (
                                <span
                                    key={i}
                                    className={`w-full cursor-default rounded-[0.4rem] border px-[0.7rem] py-[0.3rem] text-[0.775rem] font-medium ${getSkillGapClasses(gap.severity)}`}
                                >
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
