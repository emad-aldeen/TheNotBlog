"use client";

import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/slices/authSlice";

export default function Header() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="card" style={{ marginBottom: "1rem" }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <Link href="/">
            <strong>TheNotBLog</strong>
          </Link>
          <Link href="/">Posts</Link>
          {user && <Link href="/dashboard">Dashboard</Link>}
        </div>

        <div className="row">
          {user ? (
            <>
              <span className="muted">{user.name}</span>
              <button className="ghost" onClick={() => dispatch(logout())}>
                Logout
              </button>
            </>
          ) : (
            <>
              <span className="muted">Guest</span>
              <Link href="/" className="button ghost">
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
