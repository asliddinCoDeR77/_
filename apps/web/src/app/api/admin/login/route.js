// Simple admin login endpoint
export async function POST(request) {
  try {
    const body = await request.json();
    const { password } = body;

    // Simple password check (in production, use proper authentication)
    if (password === "101234567") {
      return Response.json({
        success: true,
        message: "Login successful",
      });
    } else {
      return Response.json(
        {
          success: false,
          error: "Invalid password",
        },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error("Error during login:", error);
    return Response.json({ error: "Login failed" }, { status: 500 });
  }
}