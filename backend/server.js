require("dotenv").config();
const app = require("./src/app");

const connectDB = require("./src/config/database");
connectDB();


const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Server is running now");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

