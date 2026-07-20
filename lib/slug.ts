import { customAlphabet } from "nanoid";

// Unambiguous alphabet (no 0/O, 1/l/I confusion)
const alphabet = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
export const generateSlug = customAlphabet(alphabet, 7);

const RESERVED = new Set([
  "api", "app", "dashboard", "admin", "login", "logout", "signup",
  "favicon.ico", "robots.txt", "_next", "static", "assets",
]);

export function isReservedSlug(slug: string) {
  return RESERVED.has(slug.toLowerCase());
}

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

export function isValidSlug(slug: string) {
  return SLUG_PATTERN.test(slug);
}
