import mongoose from "mongoose";

export interface IUser extends mongoose.Document {
    name: string;
    email: string;
    password: string;
    phone?: string;
    createdAt: Date;
}

const user = new mongoose.Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, required: false }
}, { timestamps: true });

const User = mongoose.model<IUser>("User", user);
export default User;