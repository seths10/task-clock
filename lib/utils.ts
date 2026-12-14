import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const getWeekdayFromIndex = (index: number) => {
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return weekdays[index];
};

export const getDayFromIndex = (index: number) => {
  const days = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th", "13th", "14th", "15th", "16th", "17th", "18th", "19th", "20th", "21st", "22nd", "23rd", "24th", "25th", "26th", "27th", "28th", "29th", "30th", "31st"];
  return days[index];
};

export const getMonthFromIndex = (index: number) => {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return months[index];
};

export const get12HourTimeFrom24HourTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const twelveHour = hours % 12 || 12;
  const paddedMinutes = String(minutes).padStart(2, "0");
  return `${twelveHour}:${paddedMinutes} ${period}`;
};
// 0x1000000 (16777216) so every colour from #000000 to #ffffff can be picked,
// and padStart so small numbers like 0xabc become "#000abc", not "#abc".
export const generateRandomColor = () => {
  const value = Math.floor(Math.random() * 0x1000000);
  return "#" + value.toString(16).padStart(6, "0");
};
