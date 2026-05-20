export const sanitizeText = (value = '') => {
  return String(value)
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1000);
};

export const redactSensitive = (value = '') => {
  return String(value)
    .replace(/sk-[A-Za-z0-9_-]+/g, '[redacted]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/password\s*[:=]\s*[^,\s]+/gi, 'password=[redacted]');
};
