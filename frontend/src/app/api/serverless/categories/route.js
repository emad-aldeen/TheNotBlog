import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function GET() {
  try {
    const response = await fetch(`${BACKEND_API_URL}/posts`, { cache: "no-store" });

    if (!response.ok) {
      return NextResponse.json({ message: "Failed to load categories" }, { status: response.status });
    }

    const payload = await response.json();
    const counts = (payload.posts || []).reduce((acc, post) => {
      const category = typeof post.category === "string" ? post.category.trim() : "";
      if (!category) {
        return acc;
      }

      const key = category.toLowerCase();
      const current = acc[key] || { name: category, count: 0 };

      acc[key] = {
        name: current.name,
        count: current.count + 1,
      };

      return acc;
    }, {});

    const categories = Object.values(counts)
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({ categories });
  } catch (_error) {
    return NextResponse.json({ message: "Serverless categories function failed" }, { status: 500 });
  }
}
