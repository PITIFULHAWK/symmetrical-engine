import React, { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  Mail,
  AlertCircle,
  CheckCircle,
  Loader,
  RefreshCw,
} from "lucide-react";
import FileUpload from "./components/FileUpload";
import PromptSelector from "./components/PromptSelector";
import SummaryEditor from "./components/SummaryEditor";
import EmailShare from "./components/EmailShare";
import { apiService } from "./services/api";
import "./App.css";

function App() {
  // State management
  const [transcriptText, setTranscriptText] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [promptType, setPromptType] = useState("general");
  const [summary, setSummary] = useState("");
  const [originalSummary, setOriginalSummary] = useState("");
  const [summaryData, setSummaryData] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showEmailShare, setShowEmailShare] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking"); // 'checking', 'online', 'offline'

  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      await apiService.healthCheck();
      setApiStatus("online");
    } catch (error) {
      setApiStatus("offline");
      console.error("API health check failed:", error);
    }
  };

  const handleFileSelect = (file) => {
    setUploadedFile(file);
    if (file) {
      // Read file content
      const reader = new FileReader();
      reader.onload = (e) => {
        setTranscriptText(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleTextChange = (text) => {
    setTranscriptText(text);
    if (text && uploadedFile) {
      setUploadedFile(null);
    }
  };

  const generateSummary = async () => {
    if (!transcriptText.trim()) {
      setError("Please provide a transcript to summarize");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiService.generateSummary({
        transcriptText: transcriptText.trim(),
        customPrompt: customPrompt.trim() || undefined,
        promptType: promptType,
      });

      const generatedSummary = response.data.summary;
      setSummary(generatedSummary);
      setOriginalSummary(generatedSummary);
      setSummaryData(response.data);
      setSuccess("Summary generated successfully!");

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const canGenerate =
    transcriptText.trim().length > 0 && !loading && apiStatus === "online";

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-auto">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
            <div className="flex items-center space-x-3">
              <FileText className="h-8 w-8 text-blue-600 flex-shrink-0" />
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                  AI Meeting Notes Summarizer
                </h1>
                <p className="text-sm text-gray-500 hidden sm:block">
                  Upload transcripts, generate AI summaries, and share via email
                </p>
              </div>
            </div>

            {/* API Status */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              <div
                className={`flex items-center space-x-1 text-sm ${
                  apiStatus === "online"
                    ? "text-green-600"
                    : apiStatus === "offline"
                    ? "text-red-600"
                    : "text-gray-500"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    apiStatus === "online"
                      ? "bg-green-500"
                      : apiStatus === "offline"
                      ? "bg-red-500"
                      : "bg-gray-400"
                  }`}
                />
                <span className="hidden sm:inline">
                  {apiStatus === "online"
                    ? "API Online"
                    : apiStatus === "offline"
                    ? "API Offline"
                    : "Checking..."}
                </span>
                <span className="sm:hidden">
                  {apiStatus === "online"
                    ? "Online"
                    : apiStatus === "offline"
                    ? "Offline"
                    : "..."}
                </span>
              </div>
              {apiStatus === "offline" && (
                <button
                  onClick={checkApiHealth}
                  className="p-1 text-gray-500 hover:text-gray-700"
                  title="Retry connection"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Left Column - Input */}
            <div className="space-y-6">
              {/* File Upload Section */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  1. Upload Transcript
                </h2>
                <FileUpload
                  onFileSelect={handleFileSelect}
                  onTextChange={handleTextChange}
                  transcriptText={transcriptText}
                  disabled={loading}
                />
              </div>

              {/* Prompt Selection */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  2. Choose Summarization Style
                </h2>
                <PromptSelector
                  customPrompt={customPrompt}
                  onCustomPromptChange={setCustomPrompt}
                  promptType={promptType}
                  onPromptTypeChange={setPromptType}
                  disabled={loading}
                />
              </div>

              {/* Generate Button */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
                <button
                  onClick={generateSummary}
                  disabled={!canGenerate}
                  className={`
                    w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-colors
                    ${
                      canGenerate
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }
                  `}
                >
                  {loading ? (
                    <Loader className="h-5 w-5 animate-spin" />
                  ) : (
                    <Sparkles className="h-5 w-5" />
                  )}
                  <span>
                    {loading ? "Generating Summary..." : "Generate Summary"}
                  </span>
                </button>

                {apiStatus === "offline" && (
                  <p className="text-red-600 text-sm mt-2 text-center">
                    Cannot generate summary - API is offline
                  </p>
                )}
              </div>
            </div>

            {/* Right Column - Output */}
            <div className="space-y-6">
              {/* Summary Display */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                  <h2 className="text-lg font-medium text-gray-900">
                    3. Review & Edit Summary
                  </h2>
                  {summary && (
                    <button
                      onClick={() => setShowEmailShare(true)}
                      className="flex items-center justify-center sm:justify-start space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors w-full sm:w-auto"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Share via Email</span>
                    </button>
                  )}
                </div>

                <SummaryEditor
                  summary={summary}
                  onSummaryChange={setSummary}
                  originalSummary={originalSummary}
                  summaryData={summaryData}
                  loading={loading}
                  error={error}
                />
              </div>
            </div>
          </div>

          {/* Status Messages */}
          {(error || success) && (
            <div className="mt-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-red-700">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">Error</span>
                  </div>
                  <p className="text-red-600 mt-1">{error}</p>
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">{success}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Email Share Modal */}
      <EmailShare
        summary={summary}
        isOpen={showEmailShare}
        onClose={() => setShowEmailShare(false)}
      />
    </div>
  );
}

export default App;
