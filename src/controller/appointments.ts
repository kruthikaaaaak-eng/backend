import type { Response } from "express";
import mongoose from "mongoose";
import Appointment from "../model/appointment.model";
import type { IAppointment } from "../model/appointment.model";
import type { AuthenticatedRequest } from "../middleware/middleware";

const availableTimes = Array.from({ length: 16 }, (_, index) => {
    const minutes = 9 * 60 + index * 30;
    return `${Math.floor(minutes / 60).toString().padStart(2, "0")}:${(minutes % 60).toString().padStart(2, "0")}`;
});

function requestObject(value: unknown): Record<string, unknown> | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
}

function validDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function appointmentJson(appointment: IAppointment) {
    return {
        id: appointment._id.toString(),
        date: appointment.date,
        slot: appointment.slot,
        title: appointment.title,
        notes: appointment.notes,
        status: appointment.status,
        createdAt: appointment.createdAt.toISOString(),
        updatedAt: appointment.updatedAt.toISOString()
    };
}

function userId(req: AuthenticatedRequest, res: Response): string | null {
    const id = req.user?.id;
    if (!id || !mongoose.isValidObjectId(id)) {
        res.status(401).json({ message: "Invalid authentication token." });
        return null;
    }
    return id;
}

function appointmentFields(body: Record<string, unknown> | null): {
    date: string;
    slot: string;
    title: string;
    notes: string;
} | null {
    const date = body?.date;
    const slot = body?.slot;
    const title = body?.title;
    const notes = body?.notes;
    if (!validDate(date) || typeof slot !== "string" || !availableTimes.includes(slot)) return null;
    if (title !== undefined && (typeof title !== "string" || title.length > 100)) return null;
    if (notes !== undefined && (typeof notes !== "string" || notes.length > 1000)) return null;
    return {
        date,
        slot,
        title: typeof title === "string" && title.trim() ? title.trim() : "Appointment",
        notes: typeof notes === "string" ? notes.trim() : ""
    };
}

export async function listAppointments(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    const appointments = await Appointment.find({ userId: id }).sort({ date: 1, slot: 1 });
    return res.json(appointments.map(appointmentJson));
}

export async function availableSlots(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    const date = req.query.date;
    if (!validDate(date)) return res.status(400).json({ message: "A valid appointment date is required." });
    const booked = await Appointment.find({ date, status: { $ne: "Cancelled" } }).select("slot");
    const taken = new Set(booked.map((appointment) => appointment.slot));
    return res.json({ slots: availableTimes.map((time) => ({ time, available: !taken.has(time) })) });
}

export async function getAppointment(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Appointment not found." });
    const appointment = await Appointment.findOne({ _id: req.params.id, userId: id });
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    return res.json(appointmentJson(appointment));
}

export async function createAppointment(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    const fields = appointmentFields(requestObject(req.body));
    if (!fields) return res.status(400).json({ message: "Enter a valid date, available time, title, and notes." });
    const occupied = await Appointment.exists({ date: fields.date, slot: fields.slot, status: { $ne: "Cancelled" } });
    if (occupied) return res.status(409).json({ message: "Slot already booked." });
    const appointment = await Appointment.create({ ...fields, userId: id, status: "Confirmed" });
    return res.status(201).json(appointmentJson(appointment));
}

export async function updateAppointment(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Appointment not found." });
    const fields = appointmentFields(requestObject(req.body));
    if (!fields) return res.status(400).json({ message: "Enter a valid date, available time, title, and notes." });
    const appointment = await Appointment.findOne({ _id: req.params.id, userId: id });
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    if (appointment.status === "Cancelled" || appointment.status === "Completed") {
        return res.status(409).json({ message: "This appointment can no longer be changed." });
    }
    const occupied = await Appointment.exists({
        _id: { $ne: appointment._id },
        date: fields.date,
        slot: fields.slot,
        status: { $ne: "Cancelled" }
    });
    if (occupied) return res.status(409).json({ message: "Slot already booked." });
    Object.assign(appointment, fields);
    await appointment.save();
    return res.json(appointmentJson(appointment));
}

export async function cancelAppointment(req: AuthenticatedRequest, res: Response) {
    const id = userId(req, res);
    if (!id) return;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Appointment not found." });
    const appointment = await Appointment.findOne({ _id: req.params.id, userId: id });
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    if (appointment.status === "Cancelled" || appointment.status === "Completed") {
        return res.status(409).json({ message: "This appointment can no longer be cancelled." });
    }
    appointment.status = "Cancelled";
    await appointment.save();
    return res.json(appointmentJson(appointment));
}
