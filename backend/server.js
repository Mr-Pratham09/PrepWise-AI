const app = require("./src/app");
require("dotenv").config();

const connectDB = require("./src/config/database");
connectDB();

const PORT = 3000;

app.use("/", (req, res) => {
    res.send("Server is running now");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

