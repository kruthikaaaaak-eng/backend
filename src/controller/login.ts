import type { Request, Response } from "express";
import User from "../model/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { IUser } from "../model/user.model";

function requestObject(value: unknown): Record<string, unknown> | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
}

function authPayload(user: IUser) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET must be set before issuing authentication tokens.");
    const id = user._id.toString();
    return {
        token: jwt.sign({ id, email: user.email }, secret, { expiresIn: "7d" }),
        user: {
            id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            createdAt: user.createdAt.toISOString()
        }
    };
}

export const signup = async (req: Request, res: Response) => {
    const body = requestObject(req.body);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
        return res.status(400).json({ message: "Enter a valid name, email, and password (at least 8 characters)." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: "An account with this email already exists." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    return res.status(201).json({ message: "Signup successful", ...authPayload(user) });
};

export const login = async (req: Request, res: Response) => {
    const body = requestObject(req.body);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid email or password." });
    }
    return res.status(200).json({ message: "Login successful", ...authPayload(user) });
};