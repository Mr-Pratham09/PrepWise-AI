import mongoose from "mongoose";

type TechnicalQuestion = {
    question: string;
    intention: string;
    answer: string;
};

type BehavioralQuestion = {
    question: string;
    intention: string;
    answer: string;
};

type SkillGap = {
    skills: string;
    severity: "low" | "medium" | "high";
};

type PreparationPlan = {
    day: number;
    focus: string;
    tasks: string[];
};

type InterviewReport = {
    jobDescription: string;
    resume?: string;
    selfDescription?: string;
    matchScore?: number;
    technicalQuestions: TechnicalQuestion[];
    behavioralQuestions: BehavioralQuestion[];
    skillGaps: SkillGap[];
    preparationPlan: PreparationPlan[];
    user?: mongoose.Types.ObjectId;
    title: string;
};

const technicalQuestionSchema = new mongoose.Schema<TechnicalQuestion>(
    {
        question: {
            type: String,
            required: [true, "Technical question is required"]
        },

        intention: {
            type: String,
            required: [true, "Intention is required"]
        },

        answer: {
            type: String,
            required: [true, "Answer is required"]
        }
    },
    {
        _id: false
    }
);

const behavioralQuestionSchema = new mongoose.Schema<BehavioralQuestion>(
    {
        question: {
            type: String,
            required: [true, "Technical question is required"]
        },

        intention: {
            type: String,
            required: [true, "Intention is required"]
        },

        answer: {
            type: String,
            required: [true, "Answer is required"]
        }
    },
    {
        _id: false
    }
);

const skillGapSchema = new mongoose.Schema<SkillGap>(
    {
        skills: {
            type: String,
            required: [true, "Skill is required"]
        },

        severity: {
            type: String,
            enum: ["low", "medium", "high"],
            required: [true, "Severity is required"]
        }
    },
    {
        _id: false
    }
);

const preparationPlanSchema = new mongoose.Schema<PreparationPlan>({
    day: {
        type: Number,
        required: [true, "Day is required"]
    },

    focus: {
        type: String,
        required: [true, "Focus is required"]
    },

    tasks: [{
        type: String,
        required: [true, "Task is required"]
    }]
});

const interviewReportSchema = new mongoose.Schema<InterviewReport>(
    {
        jobDescription: {
            type: String,
            required: [true, "Job description is required"]
        },

        resume: {
            type: String
        },

        selfDescription: {
            type: String
        },

        matchScore: {
            type: Number,
            min: 0,
            max: 100
        },

        technicalQuestions: [technicalQuestionSchema],
        behavioralQuestions: [behavioralQuestionSchema],
        skillGaps: [skillGapSchema],
        preparationPlan: [preparationPlanSchema],

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        },

        title: {
            type: String,
            required: [true, "Job title is required"]
        }
    },
    {
        timestamps: true
    }
);

const interviewReportModel = mongoose.model<InterviewReport>(
    "InterviewReport",
    interviewReportSchema
);

export = interviewReportModel;