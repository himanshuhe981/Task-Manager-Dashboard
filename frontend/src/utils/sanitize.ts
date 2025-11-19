const TAG_REGEX = /<[^>]*>?/g;

export const sanitizeInput = (value: string, maxLength: number): string => {
  if (!value) return '';
  const stripped = value.replace(TAG_REGEX, '').trim();
  return stripped.length > maxLength ? stripped.slice(0, maxLength) : stripped;
};

