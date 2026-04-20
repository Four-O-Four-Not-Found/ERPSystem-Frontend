import DOMPurify from "dompurify";

/**
 * Frontend Sanitization Utility
 * Trims strings and strips potential HTML tags for a cleaner input.
 */
export const sanitizeString = (value: string): string => {
  if (!value) return "";
  // Professional-grade sanitization using DOMPurify
  return DOMPurify.sanitize(value, { ALLOWED_TAGS: [] }).trim();
};

export const sanitizeObject = <T extends Record<string, any>>(obj: T): T => {
  const newObj = { ...obj };
  for (const key in newObj) {
    if (typeof newObj[key] === "string") {
      newObj[key] = sanitizeString(newObj[key]) as any;
    }
  }
  return newObj;
};
