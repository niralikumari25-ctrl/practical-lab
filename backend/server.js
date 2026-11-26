
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Frontend folder ka path
const frontendPath = path.join(__dirname, "../frontend");

// Frontend static files serve karo
app.use(express.static(frontendPath));

// Home page open karo
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// Task CRUD APIs
app.use("/api/tasks", taskRoutes);

// Server port
const PORT = process.env.PORT || 3000;

// Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log("Server failed:", error.message);
        process.exit(1);
    }
};

startServer();
