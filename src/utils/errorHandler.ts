// src/utils/errorHandler.ts
export class ApiError extends Error {
  status: number;
  data?: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export const handleApiError = (error: any): string => {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return "Invalid request. Please check your input.";
      case 401:
        return "Please log in again.";
      case 403:
        return "You don't have permission to do that.";
      case 404:
        return "Resource not found.";
      case 429:
        return "Too many requests. Please wait a moment.";
      case 500:
        return "Server error. Please try again later.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  if (error.name === "TypeError" && error.message.includes("fetch")) {
    return navigator.onLine
      ? "Connection timeout. Please check your network."
      : "You are offline. Please check your connection.";
  }

  return "An unexpected error occurred. Please try again.";
};
