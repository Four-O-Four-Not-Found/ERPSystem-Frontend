/**
 * Frontend Sanitization Utility
 * Trims strings and strips potential HTML tags for a cleaner input.
 */
export const sanitizeString = (value: string): string => {
  if (!value) return "";
  // Simple regex to strip HTML tags for plain-text policy
  // For more complex sanitization, a library like 'dompurify' would be used.
  return value.replace(/<[^>]*>?/gm, "").trim();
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
