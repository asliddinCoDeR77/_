// Firebase Storage utility using REST API
export class FirebaseStorage {
  constructor() {
    this.bucket = "shop-c1c78.appspot.com";
    this.projectId = "shop-c1c78";
  }

  // Generate a unique filename
  generateFileName(originalName) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split(".").pop();
    return `uploads/${timestamp}_${random}.${extension}`;
  }

  // Upload file to Firebase Storage
  async uploadFile(file, filename) {
    try {
      // Convert File/Blob to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();

      // Generate unique filename if not provided
      const fileName = filename || this.generateFileName(file.name);

      // Upload to Firebase Storage using REST API
      const uploadUrl = `https://firebasestorage.googleapis.com/v0/b/${this.bucket}/o?uploadType=media&name=${encodeURIComponent(fileName)}`;

      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: arrayBuffer,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(
          `Firebase upload failed: ${response.status} - ${error}`,
        );
      }

      const result = await response.json();

      // Generate the public download URL
      const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${this.bucket}/o/${encodeURIComponent(fileName)}?alt=media`;

      return {
        success: true,
        fileName: fileName,
        downloadUrl: downloadUrl,
        firebaseResponse: result,
      };
    } catch (error) {
      console.error("Firebase upload error:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Delete file from Firebase Storage
  async deleteFile(fileName) {
    try {
      const deleteUrl = `https://firebasestorage.googleapis.com/v0/b/${this.bucket}/o/${encodeURIComponent(fileName)}`;

      const response = await fetch(deleteUrl, {
        method: "DELETE",
      });

      if (!response.ok && response.status !== 404) {
        throw new Error(`Firebase delete failed: ${response.status}`);
      }

      return { success: true };
    } catch (error) {
      console.error("Firebase delete error:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Get file metadata from Firebase Storage
  async getFileMetadata(fileName) {
    try {
      const metadataUrl = `https://firebasestorage.googleapis.com/v0/b/${this.bucket}/o/${encodeURIComponent(fileName)}`;

      const response = await fetch(metadataUrl);

      if (!response.ok) {
        throw new Error(`Failed to get metadata: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Firebase metadata error:", error);
      return null;
    }
  }
}

export default FirebaseStorage;
