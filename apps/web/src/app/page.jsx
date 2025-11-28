"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Headphones,
  Mic,
  PenTool,
  Download,
  Menu,
  X,
} from "lucide-react";

export default function HomePage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await fetch("/api/files");
      if (!response.ok) throw new Error("Failed to fetch files");
      const data = await response.json();
      setFiles(data.files);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "speaking":
        return <Mic className="w-6 h-6" />;
      case "writing":
        return <PenTool className="w-6 h-6" />;
      case "reading":
        return <BookOpen className="w-6 h-6" />;
      case "listening":
        return <Headphones className="w-6 h-6" />;
      default:
        return null;
    }
  };

  const getCategoryFiles = (category) => {
    return files.filter((file) => file.category === category);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const categories = [
    { id: "speaking", name: "Speaking", color: "from-blue-500 to-cyan-500" },
    { id: "writing", name: "Writing", color: "from-purple-500 to-pink-500" },
    { id: "reading", name: "Reading", color: "from-green-500 to-emerald-500" },
    { id: "listening", name: "Listening", color: "from-orange-500 to-red-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-900">
      {/* Animated Background Bubbles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-blue-500 opacity-10"
            style={{
              width: `${Math.random() * 100 + 50}px`,
              height: `${Math.random() * 100 + 50}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <nav className="relative z-50 bg-black bg-opacity-50 backdrop-blur-md border-b border-blue-500 border-opacity-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                IELTS WayUp
              </h1>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8">
              <a
                href="#speaking"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Speaking
              </a>
              <a
                href="#writing"
                className="text-gray-300 hover:text-purple-400 transition-colors"
              >
                Writing
              </a>
              <a
                href="#reading"
                className="text-gray-300 hover:text-green-400 transition-colors"
              >
                Reading
              </a>
              <a
                href="#listening"
                className="text-gray-300 hover:text-orange-400 transition-colors"
              >
                Listening
              </a>
              <a
                href="/admin"
                className="text-gray-300 hover:text-cyan-400 transition-colors"
              >
                Admin
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white p-2"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {menuOpen && (
          <div className="md:hidden bg-black bg-opacity-95 backdrop-blur-lg border-t border-blue-500 border-opacity-30">
            <div className="px-4 py-4 space-y-3">
              <a
                href="#speaking"
                className="block text-gray-300 hover:text-blue-400 transition-colors py-2"
              >
                Speaking
              </a>
              <a
                href="#writing"
                className="block text-gray-300 hover:text-purple-400 transition-colors py-2"
              >
                Writing
              </a>
              <a
                href="#reading"
                className="block text-gray-300 hover:text-green-400 transition-colors py-2"
              >
                Reading
              </a>
              <a
                href="#listening"
                className="block text-gray-300 hover:text-orange-400 transition-colors py-2"
              >
                Listening
              </a>
              <a
                href="/admin"
                className="block text-gray-300 hover:text-cyan-400 transition-colors py-2"
              >
                Admin
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Master Your{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              IELTS
            </span>
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Access comprehensive study materials for Speaking, Writing, Reading,
            and Listening sections
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="text-gray-400 mt-4">Loading materials...</p>
          </div>
        ) : (
          <div className="space-y-16">
            {categories.map((category) => {
              const categoryFiles = getCategoryFiles(category.id);
              return (
                <section
                  key={category.id}
                  id={category.id}
                  className="scroll-mt-20"
                >
                  <div className="flex items-center mb-8">
                    <div
                      className={`bg-gradient-to-r ${category.color} p-3 rounded-lg mr-4`}
                    >
                      {getCategoryIcon(category.id)}
                    </div>
                    <h3 className="text-3xl font-bold text-white">
                      {category.name}
                    </h3>
                    <div className="ml-4 px-3 py-1 bg-blue-500 bg-opacity-20 rounded-full">
                      <span className="text-blue-300 text-sm">
                        {categoryFiles.length} files
                      </span>
                    </div>
                  </div>

                  {categoryFiles.length === 0 ? (
                    <div className="bg-gray-800 bg-opacity-50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 text-center">
                      <p className="text-gray-400">No files available yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categoryFiles.map((file) => (
                        <div
                          key={file.id}
                          className="group bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-1"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div
                              className={`bg-gradient-to-r ${category.color} p-2 rounded-lg opacity-80 group-hover:opacity-100 transition-opacity`}
                            >
                              {getCategoryIcon(category.id)}
                            </div>
                            <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                              {formatDate(file.upload_date)}
                            </span>
                          </div>

                          <h4 className="text-white font-semibold mb-3 line-clamp-2 group-hover:text-blue-400 transition-colors">
                            {file.filename}
                          </h4>

                          <a
                            href={file.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center justify-center w-full bg-gradient-to-r ${category.color} text-white py-2 px-4 rounded-lg hover:opacity-90 transition-opacity`}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-black bg-opacity-50 backdrop-blur-md border-t border-blue-500 border-opacity-30 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400">
            © 2025 IELTS WayUp. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Bubble Animation Styles */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
          }
          25% {
            transform: translateY(-20px) translateX(10px);
          }
          50% {
            transform: translateY(-40px) translateX(-10px);
          }
          75% {
            transform: translateY(-20px) translateX(5px);
          }
        }

        .fixed > div {
          animation: float 10s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
