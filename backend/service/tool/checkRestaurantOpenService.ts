import { searchRestaurants } from "@/backend/model/ai/restaurantTool/searchRestaurants";
import {
  DAYS,
  getMinutes,
  parseOpeningHours,
  TIME_ZONE,
} from "../utils/restaurantOpen";

export async function checkRestaurantOpenService({ name }: { name: string }) {

  const result = await searchRestaurants({ name });


  if (!result.restaurants || result.restaurants?.length === 0) {
    return {
      message: `No active restaurant found with the name ${name}`,
    };
  }

  const restaurant = result.restaurants[0];
  const openingHours = parseOpeningHours(restaurant.openingHours);

  if (!openingHours || openingHours.length === 0) {
    return {
      restaurantName: restaurant.name,
      message: "Opening hours are not available for this restaurant",
    };
  }

  const now = new Date();
  const timeString = now.toLocaleTimeString("en-US", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    hourCycle: "h23",
  });
  const dayString = now.toLocaleDateString("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
  });

  const [currentHour, currentMinute] = timeString.split(":").map(Number);
  const currentTime = currentHour * 60 + currentMinute;
  const currentDayIndex = DAYS.indexOf(dayString as (typeof DAYS)[number]);

  if (currentDayIndex === -1 || Number.isNaN(currentTime)) {
    return {
      restaurantName: restaurant.name,
      message: "Unable to determine the current opening status.",
    };
  }

  const today = openingHours.find((h) => h.day === dayString);
  let isOpen = false;

  if (today && !today.isClosed) {
    if (today.is24Hours) {
      isOpen = true;
    } else {
      const openTime = getMinutes(today.openTime);
      const closeTime = getMinutes(today.closeTime);

      if (openTime === null || closeTime === null) {
        return {
          restaurantName: restaurant.name,
          message: "The restaurant has invalid opening hours",
        };
      }

      isOpen =
        openTime < closeTime
          ? currentTime >= openTime && currentTime < closeTime
          : currentTime >= openTime;
    }
  }
  if (!isOpen) {
    const yesterdayDay = DAYS[(currentDayIndex + 6) % 7];
    const yesterday = openingHours.find((h) => h.day === yesterdayDay);

    if (yesterday && !yesterday.isClosed && !yesterday.is24Hours) {
      const prevOpen = getMinutes(yesterday.openTime);
      const prevClose = getMinutes(yesterday.closeTime);

      if (
        prevOpen !== null &&
        prevClose !== null &&
        prevOpen > prevClose &&
        currentTime < prevClose
      ) {
        isOpen = true;
      }
    }
  }
  const formattedTime = `${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`;


  return {
    restaurantName: restaurant.name,
    isOpen,
    currentDay: dayString,
    currentTime: formattedTime,
    timeZone: TIME_ZONE,
    message: isOpen
      ? `${restaurant.name} is currently open`
      : `${restaurant.name} is currently closed`,
  };
}
