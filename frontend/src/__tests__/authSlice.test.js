import { describe, expect, it } from "vitest";
import authReducer, { logout } from "../store/slices/authSlice";

describe("authSlice", () => {
  it("handles logout", () => {
    const state = {
      user: { id: "1", name: "Test", email: "test@example.com" },
      token: "token",
      loading: false,
      error: null,
    };

    const next = authReducer(state, logout());

    expect(next.user).toBeNull();
    expect(next.token).toBeNull();
  });
});
