import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
});

/**
 * @description Service to generate an interview report by sending the resume file, job description and self description to the backend.
 */

export const generateInterviewReport = async ({jobDescription, selfDescription, resumeFile}) => {
    const formData = new FormData();
    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);

    if(resumeFile) {
        formData.append("resume", resumeFile);
    }

    const response = await api.post("/api/interview", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
    return response.data;
}

/**
 * @description Service to get an interview report by interviewId.
 */

export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`);
    return response.data;
}

/** 
 * @description Service to get all interview reports of the logged in user.
 */

export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview");
    return response.data;
}

/**
 * @description Service to generate resume pdf on the basis user's resume, selfDescription and jobDescription
 */

export const generateResumePdf = async (interviewId) => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewId}`, null, {
        responseType: "blob"
    });
    return response.data;

}