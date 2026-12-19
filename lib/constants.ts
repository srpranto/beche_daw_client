export const LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Barishal",
  "Mymensingh",
  "Rangpur",
  "Cumilla",
  "Narayanganj",
] as const;

export type Location = (typeof LOCATIONS)[number];

export const CONDITIONS = ["new", "like-new", "used", "refurbished"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const CONDITION_LABELS: Record<Condition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
export const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";
