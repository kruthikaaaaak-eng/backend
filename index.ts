import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import router from "./src/route/route";

const app = express();
const port = Number(process.env.PORT ?? 8000);
const mongoUri = process.env.MONGODB_URI;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());
app.use("/api", router);

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set before starting the API.");
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((error: unknown) => {
    console.error("MongoDB connection failed", error);
    process.exitCode = 1;
  });
