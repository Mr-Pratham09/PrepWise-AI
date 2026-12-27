import axios from "axios";

import type {
    GenerateInterviewReportPayload,
    GenerateInterviewReportResponse,
    GetInterviewReportResponse,
    GetAllInterviewReportsResponse
} from "../types/interview.types";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
});

/**
 * @description Generate an interview report.
 */
export const generateInterviewReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
}: GenerateInterviewReportPayload): Promise<GenerateInterviewReportResponse> => {

    const formData = new FormData();

    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);

    if (resumeFile) {
        formData.append("resume", resumeFile);
    }

    const response = await api.post<GenerateInterviewReportResponse>(
        "/api/interview",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
};

/**
 * @description Get an interview report by ID.
 */
export const getInterviewReportById = async (
    interviewId: string
): Promise<GetInterviewReportResponse> => {

    const response = await api.get<GetInterviewReportResponse>(
        `/api/interview/report/${interviewId}`
    );

    return response.data;
};

/**
 * @description Get all interview reports of the logged-in user.
 */
export const getAllInterviewReports = async (): Promise<GetAllInterviewReportsResponse> => {

    const response = await api.get<GetAllInterviewReportsResponse>(
        "/api/interview"
    );

    return response.data;
};

/**
 * @description Generate resume PDF.
 */
export const generateResumePdf = async (
    interviewId: string
): Promise<Blob> => {

    const response = await api.post<Blob>(
        `/api/interview/resume/pdf/${interviewId}`,
        null,
        {
            responseType: "blob"
        }
    );

    return response.data;
};