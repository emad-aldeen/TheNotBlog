import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function POST(request, { params }) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ message: "Authorization header is required" }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_API_URL}/posts/${params.postId}/likes/toggle`, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
    });

    const payload = await response.json();
    return NextResponse.json(payload, { status: response.status });
  } catch (_error) {
    return NextResponse.json({ message: "Serverless like function failed" }, { status: 500 });
  }
}
