import "dotenv/config";
import app from "./src/app";
import connectDB from "./src/config/database";

const PORT = 3000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.get("/", (_req, res) => {
      res.send("Server is running now");
    });

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error: unknown) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();