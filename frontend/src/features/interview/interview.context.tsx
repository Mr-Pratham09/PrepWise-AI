import { createContext, useState } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";

import type {
    InterviewReport,
    InterviewReportSummary
} from "./types/interview.types";

type InterviewContextValue = {
    loading: boolean;
    setLoading: Dispatch<SetStateAction<boolean>>;

    report: InterviewReport | null;
    setReport: Dispatch<SetStateAction<InterviewReport | null>>;

    reports: InterviewReportSummary[];
    setReports: Dispatch<SetStateAction<InterviewReportSummary[]>>;
};

type InterviewProviderProps = {
    children: ReactNode;
};

export const InterviewContext = createContext<
    InterviewContextValue | undefined
>(undefined);

export const InterviewProvider = ({
    children
}: InterviewProviderProps) => {

    const [loading, setLoading] = useState<boolean>(false);

    const [report, setReport] = useState<InterviewReport | null>(null);

    const [reports, setReports] = useState<InterviewReportSummary[]>([]);

    return (
        <InterviewContext.Provider
            value={{
                loading,
                setLoading,
                report,
                setReport,
                reports,
                setReports
            }}
        >
            {children}
        </InterviewContext.Provider>
    );
}