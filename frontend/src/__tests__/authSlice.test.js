import { describe, expect, it } from "vitest";
import authReducer, { hydrateAuth, login, logout, register } from "../store/slices/authSlice";

const baseState = { user: null, token: null, loading: false, error: null };

describe("authSlice", () => {
  it("handles logout", () => {
    const state = { user: { id: "1" }, token: "token", loading: false, error: null };
    const next = authReducer(state, logout());
    expect(next.user).toBeNull();
    expect(next.token).toBeNull();
    expect(next.error).toBeNull();
  });

  it("hydrateAuth sets user and token", () => {
    const next = authReducer(baseState, hydrateAuth({ user: { id: "u1" }, token: "tok" }));
    expect(next.user).toEqual({ id: "u1" });
    expect(next.token).toBe("tok");
  });

  it("hydrateAuth with null payload sets nulls", () => {
    const next = authReducer(baseState, hydrateAuth(null));
    expect(next.user).toBeNull();
    expect(next.token).toBeNull();
  });

  it("register.pending sets loading true", () => {
    const next = authReducer(baseState, { type: register.pending.type });
    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
  });

  it("register.fulfilled sets user and token", () => {
    const next = authReducer(baseState, {
      type: register.fulfilled.type,
      payload: { user: { id: "u1", name: "Alice" }, token: "tok" },
    });
    expect(next.loading).toBe(false);
    expect(next.user).toEqual({ id: "u1", name: "Alice" });
    expect(next.token).toBe("tok");
  });

  it("register.rejected sets error", () => {
    const next = authReducer(baseState, {
      type: register.rejected.type,
      error: { message: "Email taken" },
    });
    expect(next.loading).toBe(false);
    expect(next.error).toBe("Email taken");
  });

  it("login.pending sets loading true", () => {
    const next = authReducer(baseState, { type: login.pending.type });
    expect(next.loading).toBe(true);
  });

  it("login.fulfilled sets user and token", () => {
    const next = authReducer(baseState, {
      type: login.fulfilled.type,
      payload: { user: { id: "u2" }, token: "t2" },
    });
    expect(next.user).toEqual({ id: "u2" });
    expect(next.token).toBe("t2");
  });

  it("login.rejected sets error", () => {
    const next = authReducer(baseState, {
      type: login.rejected.type,
      error: { message: "Invalid credentials" },
    });
    expect(next.error).toBe("Invalid credentials");
  });
});
