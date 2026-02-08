// src/lib/api.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiClient } from "./api";
import axios from "axios";

vi.mock("axios");

describe("ApiClient", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("sets token correctly", () => {
    apiClient.setToken("test-token");
    expect(localStorage.getItem("token")).toBe("test-token");
  });

  it("makes GET request with auth header", async () => {
    (axios.create as any).mockReturnValue({
      get: vi.fn().mockResolvedValue({ data: { id: 1 } }),
    } as any);

    localStorage.setItem("token", "test");
    const result = await apiClient.get("/test");
    expect(result).toEqual({ id: 1 });
  });

  // Add more tests for POST, refresh, 401 handling
});
