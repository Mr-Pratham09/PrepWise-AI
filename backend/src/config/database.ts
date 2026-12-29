import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
    const mongoURI = process.env.MONGO_URI;

    if(!mongoURI) {
        throw new Error("MONGO_URI is not defined");
    }
    
    try {

        await mongoose.connect(mongoURI);
        console.log("Connected to Database");
    }

    catch (error: unknown) {
        console.error("Database connection failed:", error);
        throw error;
    }
}

export default connectDB;