import { format } from "date-fns";

export function formatDate(date: Date): string {
	return format(date, "yyyy-MM-dd");
}

/**
 * Generates a random integer between min and max (both ends inclusive).
 * @param min 
 * @param max 
 */
export function randomInt(min: number, max: number): number {
	// Math.random is not inclusive on the `1`, so we cannot hit `max + 1` here.
	return Math.floor(Math.random() * (max + 1 - min) + min); 
}
