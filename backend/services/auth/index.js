
import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./config/db.js"
import router from "./routes/auth.route.js"

dotenv.config()

const port = process.env.PORT || 8001

const app = express()

// Middleware
app.use(express.json())

// Auth routes
app.use("/", router)

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "hello from auth"
    })
})

// Start server
const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectDb()

        // Listen on all network interfaces for ECS connectivity
        app.listen(port, "0.0.0.0", () => {
            console.log(`Auth service started at port ${port}`)
        })
    } catch (error) {
        console.error("Failed to start Auth service:", error)
        process.exit(1)
    }
}

startServer()
