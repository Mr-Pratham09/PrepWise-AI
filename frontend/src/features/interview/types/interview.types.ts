export type TechnicalQuestion = {
    question: string;
    intention: string;
    answer: string;
};

export type BehavioralQuestion = {
    question: string;
    intention: string;
    answer: string;
};

export type SkillGap = {
    skills: string;
    severity: "low" | "medium" | "high";
};

export type PreparationPlanItem = {
    day: number;
    focus: string;
    tasks: string[];
};

export type InterviewReport = {
    _id: string;
    user: string;
    title: string;
    jobDescription: string;
    resume?: string;
    selfDescription?: string;
    matchScore?: number;
    technicalQuestions: TechnicalQuestion[];
    behavioralQuestions: BehavioralQuestion[];
    skillGaps: SkillGap[];
    preparationPlan: PreparationPlanItem[];
    createdAt: string;
    updatedAt: string;
    __v?: number;
};

export type GenerateInterviewReportPayload = {
    jobDescription: string;
    selfDescription: string;
    resumeFile?: File | null;
};

export type GenerateInterviewReportResponse = {
    success: true;
    message: string;
    interviewReport: InterviewReport;
};

export type GetInterviewReportResponse = {
    success: true;
    message: string;
    interviewReport: InterviewReport;
};

export type GetAllInterviewReportsResponse = {
    success: true;
    message: string;
    interviewReports: InterviewReportSummary[];
};

export type InterviewReportSummary = Pick<
    InterviewReport,
    "_id" | "user" | "title" | "matchScore" | "createdAt" | "updatedAt"
>;