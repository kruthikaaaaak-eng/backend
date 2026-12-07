import { Router } from "express";
import { login, signup } from "../controller/login";
import { authenticateUser } from "../middleware/middleware";
import { availableSlots, cancelAppointment, createAppointment, getAppointment, listAppointments, updateAppointment } from "../controller/appointments";
import { getProfile } from "../controller/profile";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/auth/signup", signup);
router.post("/auth/login", login);
router.get("/auth/profile", authenticateUser, getProfile);
router.get("/appointments/available-slots", authenticateUser, availableSlots);
router.get("/appointments", authenticateUser, listAppointments);
router.post("/appointments", authenticateUser, createAppointment);
router.get("/appointments/:id", authenticateUser, getAppointment);
router.patch("/appointments/:id", authenticateUser, updateAppointment);
router.patch("/appointments/:id/cancel", authenticateUser, cancelAppointment);

export default router;