import sql from "@/app/api/utils/sql";
import FirebaseStorage from "@/app/api/utils/firebase-storage";

// POST - Upload a new file
export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type");

    // Handle form data uploads (direct file upload)
    if (contentType?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const category = formData.get("category");
      const filename = formData.get("filename");
      const uploadDate = formData.get("uploadDate");

      if (!file) {
        return Response.json({ error: "No file provided" }, { status: 400 });
      }

      if (!category || !filename || !uploadDate) {
        return Response.json(
          {
            error: "Missing required fields: category, filename, or uploadDate",
          },
          { status: 400 },
        );
      }

      // Validate category
      const validCategories = ["speaking", "writing", "reading", "listening"];
      if (!validCategories.includes(category)) {
        return Response.json({ error: "Invalid category" }, { status: 400 });
      }

      // Upload to Firebase Storage
      const storage = new FirebaseStorage();
      const uploadResult = await storage.uploadFile(file);

      if (!uploadResult.success) {
        return Response.json(
          {
            error: uploadResult.error || "Failed to upload file",
          },
          { status: 500 },
        );
      }

      // Save metadata to database
      const result = await sql`
        INSERT INTO files (category, filename, file_url, upload_date)
        VALUES (${category}, ${filename}, ${uploadResult.downloadUrl}, ${uploadDate})
        RETURNING id, category, filename, file_url, upload_date, created_at
      `;

      return Response.json({
        success: true,
        file: result[0],
        firebaseUrl: uploadResult.downloadUrl,
      });
    }

    // Handle JSON uploads (existing metadata-only approach)
    const body = await request.json();
    const { category, filename, fileUrl, uploadDate } = body;

    // Validate required fields
    if (!category || !filename || !fileUrl || !uploadDate) {
      return Response.json(
        {
          error:
            "Missing required fields: category, filename, fileUrl, uploadDate",
        },
        { status: 400 },
      );
    }

    // Validate category
    const validCategories = ["speaking", "writing", "reading", "listening"];
    if (!validCategories.includes(category)) {
      return Response.json(
        {
          error:
            "Invalid category. Must be one of: speaking, writing, reading, listening",
        },
        { status: 400 },
      );
    }

    // Insert file metadata into database
    const result = await sql`
      INSERT INTO files (category, filename, file_url, upload_date)
      VALUES (${category}, ${filename}, ${fileUrl}, ${uploadDate})
      RETURNING id, category, filename, file_url, upload_date, created_at
    `;

    return Response.json({
      success: true,
      file: result[0],
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return Response.json({ error: "Failed to upload file" }, { status: 500 });
  }
}

// DELETE - Remove a file
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return Response.json({ error: "File ID is required" }, { status: 400 });
    }

    // Get file info before deleting to clean up Firebase Storage
    const fileInfo = await sql`
      SELECT file_url FROM files WHERE id = ${id}
    `;

    if (fileInfo.length > 0) {
      const fileUrl = fileInfo[0].file_url;

      // If it's a Firebase Storage URL, extract filename and delete from Firebase
      if (fileUrl && fileUrl.includes("firebasestorage.googleapis.com")) {
        try {
          const urlParts = fileUrl.split("/o/")[1];
          const fileName = decodeURIComponent(urlParts.split("?")[0]);

          const storage = new FirebaseStorage();
          await storage.deleteFile(fileName);
        } catch (firebaseError) {
          console.error("Error deleting from Firebase Storage:", firebaseError);
          // Continue with database deletion even if Firebase deletion fails
        }
      }
    }

    // Delete from database
    await sql`
      DELETE FROM files
      WHERE id = ${id}
    `;

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return Response.json({ error: "Failed to delete file" }, { status: 500 });
  }
}
