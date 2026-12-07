import mongoose from "mongoose";
import type { AppointmentStatus } from "./appointment.types";

export interface IAppointment extends mongoose.Document {
    userId: mongoose.Types.ObjectId;
    date: string;
    slot: string;
    title: string;
    notes: string;
    status: AppointmentStatus;
    createdAt: Date;
    updatedAt: Date;
}

const appointmentSchema = new mongoose.Schema<IAppointment>({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true },
    slot: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
    notes: { type: String, default: "", maxlength: 1000 },
    status: { type: String, enum: ["Pending", "Confirmed", "Cancelled", "Completed"], default: "Confirmed" }
}, { timestamps: true });

const Appointment = mongoose.model<IAppointment>("Appointment", appointmentSchema);
export default Appointment;
