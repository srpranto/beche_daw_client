import { z } from "zod";
import { CONDITIONS } from "@/lib/constants";

export const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/, "Password needs at least one uppercase and one lowercase letter");

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().email("Enter a valid email address"),
  password: passwordSchema,
  role: z.enum(["user", "seller"]),
  businessName: z.string().trim().max(120).optional(),
  businessDescription: z.string().trim().max(2000).optional(),
  nidOrDocument: z.string().optional(),
  image: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export const listingSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000),
  price: z.number().int("Price must be a whole number of taka").min(1, "Price must be at least ৳1").max(10_000_000),
  categoryId: z.string().min(1, "Select a category"),
  condition: z.enum(CONDITIONS),
  location: z.string().min(1, "Select a location"),
  images: z.array(z.string().url()).min(1, "Add at least one image").max(5),
});

export type ListingFormInput = z.infer<typeof listingSchema>;

export const shippingSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(30),
  line1: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(60),
  postalCode: z.string().trim().min(3).max(12),
});

export type ShippingInput = z.infer<typeof shippingSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1, "Write a short comment").max(1000),
});

export type ProfileFormInput = {
  name: string;
  image?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
};

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  image: z.string().optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(200).optional(),
  businessName: z.string().trim().max(120).optional(),
  businessDescription: z.string().trim().max(2000).optional(),
});
