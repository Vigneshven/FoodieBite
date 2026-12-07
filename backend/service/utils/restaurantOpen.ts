import { Prisma } from "@/backend/prisma/generated/prisma/client";
import { OpeningHour } from "../types/type";

export const TIME_ZONE = "Asia/Kolkata";
export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function parseOpeningHours(
  value: Prisma.JsonValue | null,
): OpeningHour[] | null {
  if (!Array.isArray(value)) return null;

  const openingHours: OpeningHour[] = [];

  for (const item of value) {
    if (typeof item !== "object" || item === null || Array.isArray(item))
      return null;

    const record = item as Record<string, Prisma.JsonValue>;
    const day = record.day;
    const isClosed = record.isClosed;
    const openTime = record.openTime;
    const closeTime = record.closeTime;
    const is24Hours = record.is24Hours;

    if (
      typeof day !== "string" ||
      typeof isClosed !== "boolean" ||
      typeof openTime !== "string" ||
      typeof closeTime !== "string" ||
      typeof is24Hours !== "boolean"
    ) {
      return null;
    }

    openingHours.push({ day, isClosed, openTime, closeTime, is24Hours });
  }

  return openingHours;
}

export function getMinutes(time: string): number | null {
  const parts = time.split(":"); //09:30
  if (parts.length !== 2) return null; //[09,30]

  const [hourStr, minStr] = parts;

  const hours = Number(hourStr);
  const minutes = Number(minStr);

  const isValidHours = Number.isInteger(hours) && hours >= 0 && hours <= 23;
  const isValidMinutes =
    Number.isInteger(minutes) && minutes >= 0 && minutes <= 59;

  if (!isValidHours || !isValidMinutes) {
    return null;
  }

  return hours * 60 + minutes;
}
