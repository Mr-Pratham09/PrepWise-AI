import { useContext, useEffect, useCallback } from "react";
import { useParams } from "react-router";

import { InterviewContext } from "../interview.context";

import {
    generateInterviewReport,
    getInterviewReportById,
    getAllInterviewReports,
    generateResumePdf
} from "../services/interview.api";

import type {
    GenerateInterviewReportPayload,
    InterviewReport
} from "../types/interview.types";


export const useInterview = () => {

    const context = useContext(InterviewContext);

    const { interviewId } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;


    const generateReport = async ({
        jobDescription,
        selfDescription,
        resumeFile
    }: GenerateInterviewReportPayload): Promise<InterviewReport | null> => {

        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            });

            setReport(response.interviewReport);

            return response.interviewReport;

        } catch (err: unknown) {
            console.log(err);
            return null;
        }
    };


    const getReportById = useCallback(async (
        interviewId: string
    ): Promise<InterviewReport | null> => {

        setLoading(true);

        try {
            const response = await getInterviewReportById(interviewId);

            setReport(response.interviewReport);

            return response.interviewReport;

        } catch (err: unknown) {
            console.log(err);
            return null;

        } finally {
            setLoading(false);
        }

    }, [setLoading, setReport]);


    const getAllReports = useCallback(async () => {

        setLoading(true);

        try {
            const response = await getAllInterviewReports();

            setReports(response.interviewReports);

            return response.interviewReports;

        } catch (err: unknown) {
            console.log(err);
            return [];

        } finally {
            setLoading(false);
        }

    }, [setLoading, setReports]);


    const getResumePdf = async (interviewId: string): Promise<Blob> => {
        return await generateResumePdf(interviewId);
    };


    useEffect(() => {

        if (interviewId) {
            getReportById(interviewId);
        } else {
            getAllReports();
        }

    }, [interviewId, getReportById, getAllReports]);


    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getAllReports,
        getResumePdf
    };
}