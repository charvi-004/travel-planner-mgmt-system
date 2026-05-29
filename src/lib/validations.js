import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const tripSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  budget: z.coerce.number().positive("Budget must be positive"),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"]).optional(),
  coverImage: z.string().url().optional().or(z.literal("")),
});

export const expenseSchema = z.object({
  tripId: z.string().min(1),
  category: z.enum([
    "FOOD",
    "TRANSPORT",
    "ACCOMMODATION",
    "ACTIVITIES",
    "SHOPPING",
    "OTHER",
  ]),
  amount: z.coerce.number().positive("Amount must be positive"),
  description: z.string().optional(),
  expenseDate: z.string().optional(),
});

export const destinationSchema = z.object({
  tripId: z.string().min(1),
  name: z.string().min(2),
  country: z.string().min(2),
  city: z.string().min(2),
  description: z.string().optional(),
  arrivalDate: z.string().optional(),
  departureDate: z.string().optional(),
  orderIndex: z.coerce.number().int().optional(),
});

export const activitySchema = z.object({
  tripId: z.string().min(1),
  destinationId: z.string().optional(),
  itineraryId: z.string().optional(),
  title: z.string().min(2),
  description: z.string().optional(),
  scheduledAt: z.string().min(1),
  durationMins: z.coerce.number().int().optional(),
  cost: z.coerce.number().min(0).optional(),
  location: z.string().optional(),
});

export const itinerarySchema = z.object({
  tripId: z.string().min(1),
  dayNumber: z.coerce.number().int().positive(),
  date: z.string().min(1),
  title: z.string().min(2),
  notes: z.string().optional(),
});

export const hotelSchema = z.object({
  tripId: z.string().min(1),
  destinationId: z.string().optional(),
  name: z.string().min(2),
  address: z.string().optional(),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  cost: z.coerce.number().min(0).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
});

export const transportSchema = z.object({
  tripId: z.string().min(1),
  type: z.enum(["FLIGHT", "TRAIN", "BUS", "CAR", "FERRY", "OTHER"]),
  fromPlace: z.string().min(2),
  toPlace: z.string().min(2),
  departureAt: z.string().min(1),
  arrivalAt: z.string().optional(),
  cost: z.coerce.number().min(0).optional(),
  reference: z.string().optional(),
});
