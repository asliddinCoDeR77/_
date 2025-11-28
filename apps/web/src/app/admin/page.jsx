"use client";

import { useState, useEffect } from "react";
import { Upload, Trash2, Lock, LogOut, Home, FileText } from "lucide-react";
import useUpload from "@/utils/useUpload";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [category, setCategory] = useState("speaking");
  const [filename, setFilename] = useState("");
  const [uploadDate, setUploadDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [files, setFiles] = useState([]);

  const [upload, { loading: uploading }] = useUpload();
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (isAuthenticated) {
      fetchFiles();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        setIsAuthenticated(true);
        setPassword("");
      } else {
        setLoginError("Invalid password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Login failed. Please try again.");
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await fetch("/api/files");
      if (!response.ok) throw new Error("Failed to fetch files");
      const data = await response.json();
      setFiles(data.files);
    } catch (error) {
      console.error("Error fetching files:", error);
      showMessage("error", "Failed to load files");
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      if (!filename) {
        setFilename(file.name);
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      showMessage("error", "Please select a file");
      return;
    }

    if (!filename.trim()) {
      showMessage("error", "Please enter a filename");
      return;
    }

    try {
      // Create FormData for direct file upload to Firebase
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("category", category);
      formData.append("filename", filename);
      formData.append("uploadDate", uploadDate);

      const response = await fetch("/api/files/upload", {
        method: "POST",
        body: formData, // Send FormData instead of JSON
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Upload failed");
      }

      const result = await response.json();
      showMessage("success", "File uploaded successfully to Firebase Storage!");

      // Reset form
      setFilename("");
      setSelectedFile(null);
      setUploadDate(new Date().toISOString().split("T")[0]);
      document.getElementById("fileInput").value = "";

      // Refresh files list
      fetchFiles();
    } catch (error) {
      console.error("Upload error:", error);
      showMessage("error", error.message || "Failed to upload file");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const response = await fetch(`/api/files/upload?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");

      showMessage("success", "File deleted successfully");
      fetchFiles();
    } catch (error) {
      console.error("Delete error:", error);
      showMessage("error", "Failed to delete file");
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword("");
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-4 rounded-full">
                <Lock className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-white text-center mb-2">
              Admin Login
            </h1>
            <p className="text-gray-400 text-center mb-8">
              IELTS WayUp Admin Panel
            </p>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-gray-300 mb-2 font-medium">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Enter admin password"
                  required
                />
              </div>

              {loginError && (
                <div className="bg-red-500 bg-opacity-20 border border-red-500 text-red-300 px-4 py-3 rounded-lg">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Login
              </button>
            </form>

            <div className="mt-6 text-center">
              <a
                href="/"
                className="text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-900">
      {/* Header */}
      <header className="bg-black bg-opacity-50 backdrop-blur-md border-b border-blue-500 border-opacity-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              IELTS WayUp Admin
            </h1>
            <div className="flex items-center space-x-4">
              <a
                href="/"
                className="text-gray-300 hover:text-blue-400 transition-colors inline-flex items-center"
              >
                <Home className="w-5 h-5 mr-2" />
                Home
              </a>
              <button
                onClick={handleLogout}
                className="bg-red-500 bg-opacity-20 border border-red-500 text-red-300 px-4 py-2 rounded-lg hover:bg-opacity-30 transition-all inline-flex items-center"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message Alert */}
        {message.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-lg border ${
              message.type === "success"
                ? "bg-green-500 bg-opacity-20 border-green-500 text-green-300"
                : "bg-red-500 bg-opacity-20 border-red-500 text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Form */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center mb-6">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 rounded-lg mr-3">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Upload File</h2>
            </div>

            <form onSubmit={handleUpload} className="space-y-6">
              <div>
                <label className="block text-gray-300 mb-2 font-medium">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="speaking">Speaking</option>
                  <option value="writing">Writing</option>
                  <option value="reading">Reading</option>
                  <option value="listening">Listening</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 mb-2 font-medium">
                  File Name
                </label>
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="e.g., Speaking Practice Part 1.pdf"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-2 font-medium">
                  Upload Date
                </label>
                <input
                  type="date"
                  value={uploadDate}
                  onChange={(e) => setUploadDate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-300 mb-2 font-medium">
                  Select File
                </label>
                <input
                  id="fileInput"
                  type="file"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.mp3,.wav,.html,.htm"
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-500 file:text-white file:cursor-pointer hover:file:bg-blue-600"
                  required
                />
                <p className="text-gray-400 text-sm mt-2">
                  Supported: PDF, DOC, DOCX, HTML, MP3, WAV
                </p>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? "Uploading..." : "Upload File"}
              </button>
            </form>
          </div>

          {/* Files List */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center mb-6">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-lg mr-3">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Uploaded Files</h2>
              <div className="ml-auto px-3 py-1 bg-blue-500 bg-opacity-20 rounded-full">
                <span className="text-blue-300 text-sm">
                  {files.length} total
                </span>
              </div>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {files.length === 0 ? (
                <p className="text-gray-400 text-center py-8">
                  No files uploaded yet
                </p>
              ) : (
                files.map((file) => (
                  <div
                    key={file.id}
                    className="bg-gray-700 bg-opacity-50 border border-gray-600 rounded-lg p-4 hover:border-blue-500 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">
                          {file.filename}
                        </h3>
                        <div className="flex items-center space-x-3 text-sm text-gray-400">
                          <span className="capitalize bg-gray-600 px-2 py-1 rounded">
                            {file.category}
                          </span>
                          <span>
                            {new Date(file.upload_date).toLocaleDateString()}
                          </span>
                          {file.file_url &&
                            file.file_url.includes(
                              "firebasestorage.googleapis.com",
                            ) && (
                              <span className="bg-orange-500 bg-opacity-20 text-orange-300 px-2 py-1 rounded text-xs">
                                Firebase
                              </span>
                            )}
                        </div>
                        {file.file_url && (
                          <div className="mt-2">
                            <a
                              href={file.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 transition-colors text-sm"
                            >
                              View File →
                            </a>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(file.id)}
                        className="ml-4 text-red-400 hover:text-red-300 transition-colors p-2"
                        title="Delete file"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
