import React, { useState, useEffect } from "react";
import {
  Save,
  Copy,
  Download,
  RotateCcw,
  Edit3,
  Eye,
  CheckCircle,
  AlertCircle,
  Bold,
  Italic,
  List,
} from "lucide-react";
import {
  copyToClipboard,
  downloadTextAsFile,
  formatDate,
} from "../utils/helpers";

const SummaryEditor = ({
  summary,
  onSummaryChange,
  originalSummary,
  summaryData,
  loading,
  error,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState(""); // 'saving', 'saved', 'error'
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    setHasChanges(summary !== originalSummary);
  }, [summary, originalSummary]);

  const handleSave = () => {
    setSaveStatus("saving");
    // Simulate save operation
    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(""), 2000);
    }, 500);
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(summary);
    setCopyStatus(success ? "success" : "error");
    setTimeout(() => setCopyStatus(""), 2000);
  };

  const handleDownload = () => {
    const timestamp = new Date().toISOString().split("T")[0];
    downloadTextAsFile(summary, `meeting-summary-${timestamp}.txt`);
  };

  const handleReset = () => {
    onSummaryChange(originalSummary);
    setIsEditing(false);
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing);
  };

  const formatText = (format) => {
    const textarea = document.getElementById('summary-textarea');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = summary.substring(start, end);
    
    let formattedText = '';
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'list':
        formattedText = `• ${selectedText}`;
        break;
      default:
        formattedText = selectedText;
    }
    
    const newText = summary.substring(0, start) + formattedText + summary.substring(end);
    onSummaryChange(newText);
    
    // Set cursor position after formatting
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
    }, 0);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 text-red-700">
          <AlertCircle className="h-5 w-5" />
          <span className="font-medium">Error generating summary</span>
        </div>
        <p className="text-red-600 mt-2">{error}</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <p className="text-gray-500">
          No summary generated yet. Upload a transcript and click "Generate
          Summary" to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              Meeting Summary
            </h3>
            {summaryData && (
              <div className="text-sm text-gray-500 mt-1">
                Generated {formatDate(summaryData.generatedAt)} •
                {summaryData.compressionRatio}% compression •
                {summaryData.summaryLength} characters
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Edit/View Toggle */}
            <button
              onClick={toggleEditMode}
              className={`
                flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
                ${
                  isEditing
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }
              `}
            >
              {isEditing ? (
                <Eye className="h-4 w-4" />
              ) : (
                <Edit3 className="h-4 w-4" />
              )}
              <span>{isEditing ? "Preview" : "Edit"}</span>
            </button>

            {/* Action Buttons */}
            <div className="flex items-center space-x-1">
              <button
                onClick={handleCopy}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                title="Copy to clipboard"
              >
                <Copy className="h-4 w-4" />
              </button>

              <button
                onClick={handleDownload}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                title="Download as text file"
              >
                <Download className="h-4 w-4" />
              </button>

              {hasChanges && (
                <>
                  <button
                    onClick={handleReset}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                    title="Reset to original"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={saveStatus === "saving"}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Status Messages */}
        <div className="mt-2 space-y-1">
          {hasChanges && (
            <div className="text-sm text-amber-600">
              You have unsaved changes
            </div>
          )}

          {saveStatus === "saved" && (
            <div className="flex items-center space-x-1 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span>Changes saved</span>
            </div>
          )}

          {copyStatus === "success" && (
            <div className="flex items-center space-x-1 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span>Copied to clipboard</span>
            </div>
          )}

          {copyStatus === "error" && (
            <div className="flex items-center space-x-1 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              <span>Failed to copy</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {isEditing ? (
          <div className="space-y-3">
            {/* Formatting Toolbar */}
            <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-md border">
              <span className="text-sm text-gray-600 mr-2">Format:</span>
              <button
                onClick={() => formatText('bold')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                onClick={() => formatText('italic')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                title="Italic"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                onClick={() => formatText('list')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600 hover:text-gray-800"
                title="Bullet List"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
            
            {/* Textarea */}
            <textarea
              id="summary-textarea"
              value={summary}
              onChange={(e) => onSummaryChange(e.target.value)}
              className="w-full min-h-[300px] p-4 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 resize-vertical text-gray-900 bg-white placeholder-gray-500 font-mono text-sm"
              placeholder="Edit your summary here..."
              style={{ color: "#111827", backgroundColor: "#ffffff" }}
            />
          </div>
        ) : (
          <div
            className="prose max-w-none min-h-[300px] p-4 border border-gray-200 rounded-md bg-white text-gray-900"
            dangerouslySetInnerHTML={{ __html: summary }}
          />
        )}
      </div>
    </div>
  );
};

export default SummaryEditor;
