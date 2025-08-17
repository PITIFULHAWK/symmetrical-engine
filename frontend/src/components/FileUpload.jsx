import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, X, AlertCircle } from "lucide-react";
import { isTextFile, formatFileSize } from "../utils/helpers";

const FileUpload = ({
  onFileSelect,
  onTextChange,
  transcriptText,
  disabled,
}) => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState("");

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      setError("");

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors.some((e) => e.code === "file-too-large")) {
          setError("File is too large. Maximum size is 10MB.");
        } else if (
          rejection.errors.some((e) => e.code === "file-invalid-type")
        ) {
          setError("Only .txt files are allowed.");
        } else {
          setError("File upload failed. Please try again.");
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];

        if (!isTextFile(file)) {
          setError("Only .txt files are allowed.");
          return;
        }

        setUploadedFile(file);
        onFileSelect(file);

        // Clear text input when file is uploaded
        if (onTextChange) {
          onTextChange("");
        }
      }
    },
    [onFileSelect, onTextChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled,
  });

  const removeFile = () => {
    setUploadedFile(null);
    setError("");
    onFileSelect(null);
  };

  const handleTextChange = (e) => {
    const text = e.target.value;
    onTextChange(text);

    // Clear uploaded file when text is entered
    if (text.trim() && uploadedFile) {
      setUploadedFile(null);
      onFileSelect(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* File Upload Area */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Upload Transcript File
        </label>

        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${
              isDragActive
                ? "border-blue-400 bg-blue-50"
                : "border-gray-300 hover:border-gray-400"
            }
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            ${error ? "border-red-300 bg-red-50" : ""}
          `}
        >
          <input {...getInputProps()} />

          {uploadedFile ? (
            <div className="flex items-center justify-center space-x-3">
              <File className="h-8 w-8 text-green-500" />
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900">
                  {uploadedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(uploadedFile.size)}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile();
                }}
                className="p-1 hover:bg-gray-100 rounded-full"
                disabled={disabled}
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">
                  {isDragActive
                    ? "Drop the file here..."
                    : "Drag & drop a .txt file here, or click to select"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Maximum file size: 10MB
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center space-x-2 text-red-600 text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* OR Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">OR</span>
        </div>
      </div>

      {/* Text Input Area */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Paste Transcript Text
        </label>
        <textarea
          value={transcriptText}
          onChange={handleTextChange}
          placeholder="Paste your meeting transcript here..."
          disabled={disabled}
          className={`
            w-full h-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm
            focus:ring-blue-500 focus:border-blue-500 resize-vertical
            text-gray-900 bg-white placeholder-gray-500
            ${disabled ? "bg-gray-50 cursor-not-allowed" : ""}
          `}
          style={{ color: "#111827", backgroundColor: "#ffffff" }}
        />
        {transcriptText && (
          <p className="text-xs text-gray-500">
            {transcriptText.trim().split(/\s+/).length} words,{" "}
            {transcriptText.length} characters
          </p>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
