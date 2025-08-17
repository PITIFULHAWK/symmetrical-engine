import React, { useState, useEffect } from "react";
import { ChevronDown, Info, Sparkles } from "lucide-react";
import { apiService } from "../services/api";

const PromptSelector = ({
  customPrompt,
  onCustomPromptChange,
  promptType,
  onPromptTypeChange,
  disabled,
}) => {
  const [availablePrompts, setAvailablePrompts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    fetchPromptTypes();
  }, []);

  useEffect(() => {
    // Show custom prompt area if custom prompt is provided or custom type is selected
    setShowCustom(!!customPrompt || promptType === "custom");
  }, [customPrompt, promptType]);

  const fetchPromptTypes = async () => {
    try {
      setLoading(true);
      const response = await apiService.getPromptTypes();
      setAvailablePrompts(response.data.defaultPrompts || []);
    } catch (err) {
      setError("Failed to load prompt types");
      console.error("Error fetching prompt types:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePromptTypeChange = (type) => {
    onPromptTypeChange(type);

    if (type !== "custom") {
      // Clear custom prompt when selecting a predefined type
      onCustomPromptChange("");
      setShowCustom(false);
    } else {
      setShowCustom(true);
    }
  };

  const handleCustomPromptChange = (e) => {
    const value = e.target.value;
    onCustomPromptChange(value);

    if (value.trim()) {
      onPromptTypeChange("custom");
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          <Sparkles className="inline h-4 w-4 mr-1" />
          AI Summarization Prompt
        </label>

        {loading ? (
          <div className="text-sm text-gray-500">Loading prompt options...</div>
        ) : error ? (
          <div className="text-sm text-red-600">{error}</div>
        ) : (
          <div className="space-y-3">
            {/* Predefined Prompts */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                Quick Prompts
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availablePrompts.map((prompt) => (
                  <button
                    key={prompt.type}
                    onClick={() => handlePromptTypeChange(prompt.type)}
                    disabled={disabled}
                    className={`
                      p-3 text-left border rounded-lg transition-colors text-sm
                      ${
                        promptType === prompt.type
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      }
                      ${
                        disabled
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }
                    `}
                  >
                    <div className="font-medium">{prompt.displayName}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {prompt.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Prompt Toggle */}
            <div className="border-t pt-3">
              <button
                onClick={() => {
                  setShowCustom(!showCustom);
                  if (!showCustom) {
                    handlePromptTypeChange("custom");
                  }
                }}
                disabled={disabled}
                className={`
                  flex items-center justify-between w-full p-2 text-left border rounded-lg transition-colors
                  ${
                    showCustom || promptType === "custom"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }
                  ${
                    disabled
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }
                `}
              >
                <span className="text-sm font-medium">Custom Prompt</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    showCustom ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* Custom Prompt Input */}
            {showCustom && (
              <div className="space-y-2">
                <textarea
                  value={customPrompt}
                  onChange={handleCustomPromptChange}
                  placeholder="Enter your custom summarization instructions here... (e.g., 'Create a technical summary focusing on implementation details and next steps')"
                  disabled={disabled}
                  className={`
                    w-full h-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm
                    focus:ring-blue-500 focus:border-blue-500 resize-vertical text-sm
                    text-gray-900 bg-white placeholder-gray-500
                    ${disabled ? "bg-gray-50 cursor-not-allowed" : ""}
                  `}
                  style={{ color: "#111827", backgroundColor: "#ffffff" }}
                />
                <div className="flex items-start space-x-2 text-xs text-gray-500">
                  <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span>
                    Be specific about what you want in the summary. For example:
                    format (bullet points, paragraphs), focus areas (action
                    items, decisions, technical details), or target audience
                    (executives, developers, team members).
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Prompt Preview */}
      {promptType && promptType !== "custom" && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs font-medium text-gray-600 mb-1">
            Selected Prompt:
          </div>
          <div className="text-sm text-gray-700">
            {availablePrompts.find((p) => p.type === promptType)?.description}
          </div>
        </div>
      )}
    </div>
  );
};

export default PromptSelector;
