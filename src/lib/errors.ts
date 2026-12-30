export function errorMessage(caught: unknown, fallback = 'Something went wrong.'): string {
  if (caught instanceof Error && caught.message) return caught.message;
  if (typeof caught === 'object' && caught && 'message' in caught) {
    const message = (caught as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}
