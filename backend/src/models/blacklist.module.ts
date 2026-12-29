import mongoose from "mongoose";

type BlacklistToken = {
    token: string;
    createdAt?: Date;
    updatedAt?: Date;
};

const blacklistTokenSchema = new mongoose.Schema<BlacklistToken>(
    {
        token: {
            type: String,
            required: [true, "token is required to be added in blacklist"]
        }
    },
    {
        timestamps: true
    }
);

const tokenBlacklistModel = mongoose.model<BlacklistToken>("blacklistTokens", blacklistTokenSchema);

export = tokenBlacklistModel;