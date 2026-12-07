import type { Response } from "express";
import mongoose from "mongoose";
import User from "../model/user.model";
import type { AuthenticatedRequest } from "../middleware/middleware";

export async function getProfile(req: AuthenticatedRequest, res: Response) {
    const id = req.user?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
        return res.status(401).json({ message: "Invalid authentication token." });
    }

    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "User profile not found." });
    return res.json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt.toISOString()
    });
}
