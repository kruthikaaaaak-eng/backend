import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

export const authenticateUser = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: "JWT secret is not defined" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof decoded === "string" || typeof decoded.id !== "string" || typeof decoded.email !== "string") {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = {
            id: decoded.id,
            email: decoded.email
        };
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
};