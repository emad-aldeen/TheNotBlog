"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, register } from "../store/slices/authSlice";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

export default function AuthPanel() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);

  if (user) {
    return null;
  }

  const submit = async (event) => {
    event.preventDefault();
    if (mode === "login") {
      await dispatch(login({ email: form.email, password: form.password }));
    } else {
      await dispatch(register(form));
    }
  };

  return (
    <section className="card" style={{ marginBottom: "1rem" }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{mode === "login" ? "Login" : "Register"}</h3>
        <button
          className="ghost"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          type="button"
        >
          {mode === "login" ? "Need an account?" : "Already registered?"}
        </button>
      </div>

      <form onSubmit={submit} className="grid" style={{ marginTop: "1rem" }}>
        {mode === "register" && (
          <input
            placeholder="Your name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          required
        />
        {error && <p style={{ color: "#d62828", margin: 0 }}>{error}</p>}
        <button className="primary" type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
        </button>
      </form>
    </section>
  );
}
