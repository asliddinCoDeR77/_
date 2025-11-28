import sql from "@/app/api/utils/sql";

// GET all files, optionally filtered by category
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    let files;
    if (category) {
      files = await sql`
        SELECT id, category, filename, file_url, upload_date, created_at
        FROM files
        WHERE category = ${category}
        ORDER BY upload_date DESC, created_at DESC
      `;
    } else {
      files = await sql`
        SELECT id, category, filename, file_url, upload_date, created_at
        FROM files
        ORDER BY category, upload_date DESC
      `;
    }

    return Response.json({ files });
  } catch (error) {
    console.error("Error fetching files:", error);
    return Response.json({ error: "Failed to fetch files" }, { status: 500 });
  }
}
