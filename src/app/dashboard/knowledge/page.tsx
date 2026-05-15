"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ContentSourceType } from "@/types";
import {
  FileText, Plus, Trash2, Loader2, Link, Upload, Type,
  File, FileSpreadsheet, FileArchive, Globe, CheckCircle2,
  AlertCircle, ExternalLink, ChevronDown, CheckCircle
} from "lucide-react";

type SourceType = ContentSourceType;
type TabType = SourceType;

interface KnowledgeItem {
  id: string;
  content: string;
  sourceType: SourceType;
  sourceName: string;
  createdAt: string;
}

interface BotInfo {
  id: string;
  name: string;
  botName: string;
  primaryColor: string;
  domain: string;
}

export default function KnowledgeBasePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    }>
      <KnowledgeContent />
    </Suspense>
  );
}

function KnowledgeContent() {
  const [activeTab, setActiveTab] = useState<TabType>("text");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [schoolLoading, setSchoolLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [bots, setBots] = useState<BotInfo[]>([]);
  const [showBotSelector, setShowBotSelector] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const schoolIdParam = searchParams.get("schoolId");

  // Load school ID on mount
  useEffect(() => {
    const loadSchool = async () => {
      try {
        const response = await fetch("/api/config");
        const data = await response.json();
        if (data.success && data.schools.length > 0) {
          setBots(data.schools);
          // Use schoolId from URL query param, or fall back to first school
          const targetBot = schoolIdParam
            ? data.schools.find((s: BotInfo) => s.id === schoolIdParam)
            : data.schools[0];
          const id = targetBot?.id || data.schools[0].id;
          setSchoolId(id);
          loadItems(id);
        }
      } catch (error) {
        console.error("Failed to load school config:", error);
      } finally {
        setSchoolLoading(false);
      }
    };
    loadSchool();
  }, [schoolIdParam]);

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !schoolId) return;
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId, content }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setContent("");
        loadItems(schoolId);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update knowledge base" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !schoolId) return;

    let processedUrl = url.trim();
    if (!processedUrl.startsWith("http://") && !processedUrl.startsWith("https://")) {
      processedUrl = "https://" + processedUrl;
      setUrl(processedUrl);
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId, url: processedUrl }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setUrl("");
        loadItems(schoolId);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to process URL" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSubmit = async () => {
    if (!selectedFile || !schoolId) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("schoolId", schoolId);

      const response = await fetch("/api/ingest", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        loadItems(schoolId);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to process file" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  const loadItems = async (sid: string) => {
    try {
      const response = await fetch(`/api/ingest?schoolId=${sid}`);
      const data = await response.json();
      if (data.success) {
        setItems(
          data.items.map((item: any) => ({
            id: item.id,
            content: item.content,
            sourceType: item.sourceType || "text",
            sourceName: item.sourceName || "",
            createdAt: item.createdAt,
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load items:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!schoolId) return;
    try {
      const response = await fetch(`/api/ingest?id=${id}&schoolId=${schoolId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setItems(items.filter((item) => item.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete item:", error);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const formatSourceName = (item: KnowledgeItem): string => {
    if (item.sourceType === "url") {
      try {
        const urlObj = new URL(item.sourceName);
        return urlObj.hostname + urlObj.pathname.substring(0, 30);
      } catch {
        return item.sourceName.substring(0, 40);
      }
    }
    return item.sourceName || "Unknown";
  };

  const getSourceIcon = (type: SourceType) => {
    switch (type) {
      case "file": return <File className="h-4 w-4" />;
      case "url": return <Globe className="h-4 w-4" />;
      default: return <Type className="h-4 w-4" />;
    }
  };

  const getSourceBadgeStyle = (type: SourceType) => {
    switch (type) {
      case "file": return "bg-blue-100 text-blue-700";
      case "url": return "bg-emerald-100 text-emerald-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getSourceLabel = (type: SourceType) => {
    switch (type) {
      case "file": return "File";
      case "url": return "URL";
      default: return "Text";
    }
  };

  const getFileIcon = (name: string) => {
    const ext = name.toLowerCase().split(".").pop();
    switch (ext) {
      case "pdf": return <FileArchive className="h-5 w-5 text-red-500" />;
      case "docx": return <FileText className="h-5 w-5 text-blue-500" />;
      case "csv": return <FileSpreadsheet className="h-5 w-5 text-green-500" />;
      default: return <File className="h-5 w-5 text-gray-500" />;
    }
  };

  const switchBot = (botId: string) => {
    setSchoolId(botId);
    setShowBotSelector(false);
    setItems([]);
    loadItems(botId);
    setMessage(null);
  };

  if (schoolLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!schoolId) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="text-gray-600 mt-2">Add information about your school.</p>
        </div>
        <Alert variant="destructive">
          <AlertDescription>
            No school configuration found. Please go to <strong>Customization</strong> to set up your school first.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const selectedBot = bots.find((b) => b.id === schoolId);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Knowledge Base</h1>
        <p className="text-gray-600 mt-2">
          Add information from text, files, or web pages. The chatbot will use this data to answer questions accurately.
        </p>
      </div>

      {/* Bot Selector */}
      {bots.length > 1 && (
        <div className="relative mb-6">
          <Label className="text-sm font-medium text-gray-700 mb-1.5 block">Select Chatbot</Label>
          <button
            onClick={() => setShowBotSelector(!showBotSelector)}
            className="w-full flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-purple-300 transition-colors"
          >
            {selectedBot && (
              <>
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shrink-0"
                  style={{ backgroundColor: selectedBot.primaryColor }}
                >
                  {selectedBot.botName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-900">{selectedBot.botName}</p>
                  <p className="text-xs text-gray-500">{selectedBot.name} — {selectedBot.domain}</p>
                </div>
              </>
            )}
            <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${showBotSelector ? "rotate-180" : ""}`} />
          </button>

          {showBotSelector && (
            <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              {bots.map((bot) => (
                <button
                  key={bot.id}
                  onClick={() => switchBot(bot.id)}
                  className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left ${
                    bot.id === schoolId ? "bg-purple-50" : ""
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ backgroundColor: bot.primaryColor }}
                  >
                    {bot.botName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{bot.botName}</p>
                    <p className="text-xs text-gray-500">{bot.domain}</p>
                  </div>
                  {bot.id === schoolId && (
                    <CheckCircle className="h-4 w-4 text-purple-600 ml-auto" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-8">
        {/* Input Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Knowledge
            </CardTitle>
            <CardDescription>
              Choose a source type below to add content to your school&apos;s knowledge base.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab("text")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "text"
                    ? "border-purple-600 text-purple-700"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Type className="h-4 w-4" />
                Text
              </button>
              <button
                onClick={() => setActiveTab("file")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "file"
                    ? "border-purple-600 text-purple-700"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Upload className="h-4 w-4" />
                File Upload
              </button>
              <button
                onClick={() => setActiveTab("url")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "url"
                    ? "border-purple-600 text-purple-700"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Link className="h-4 w-4" />
                URL / Link
              </button>
            </div>

            {/* Text Tab */}
            {activeTab === "text" && (
              <form onSubmit={handleTextSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="content">School Information</Label>
                  <Textarea
                    id="content"
                    placeholder={`Example: Our school was founded in 1990. We offer programs in Science, Arts, and Technology. The admission requirements include...\n\nPaste your school handbook, policies, program descriptions, or any important information here.`}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={10}
                    className="resize-none"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading || !content.trim()}>
                    {isLoading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                    ) : (
                      <><FileText className="mr-2 h-4 w-4" /> Add to Knowledge Base</>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* File Upload Tab */}
            {activeTab === "file" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload File</Label>
                  <div
                    onDrop={handleFileDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                      dragOver
                        ? "border-purple-500 bg-purple-50"
                        : selectedFile
                        ? "border-green-300 bg-green-50"
                        : "border-gray-300 hover:border-purple-400 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt,.md,.csv,.json,.xml,.html,.htm"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    {selectedFile ? (
                      <div className="flex flex-col items-center gap-2">
                        {getFileIcon(selectedFile.name)}
                        <p className="font-medium text-gray-700 text-sm">{selectedFile.name}</p>
                        <p className="text-xs text-gray-500">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-10 w-10 text-gray-400" />
                        <p className="font-medium text-gray-700 text-sm">
                          Drop a file here or click to browse
                        </p>
                        <p className="text-xs text-gray-500">
                          Supported: PDF, DOCX, TXT, MD, CSV, JSON, XML, HTML (max 10MB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button
                    onClick={handleFileSubmit}
                    disabled={isLoading || !selectedFile}
                  >
                    {isLoading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                    ) : (
                      <><Upload className="mr-2 h-4 w-4" /> Upload & Process</>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* URL Tab */}
            {activeTab === "url" && (
              <form onSubmit={handleUrlSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="url">Website URL</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="url"
                      type="text"
                      placeholder="https://example.com/school-info or https://vi.wikipedia.org/wiki/..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    The system will fetch the page content and automatically index it for the chatbot.
                  </p>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading || !url.trim()}>
                    {isLoading ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching & Processing...</>
                    ) : (
                      <><Globe className="mr-2 h-4 w-4" /> Fetch & Add</>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Message */}
            {message && (
              <div className="mt-4">
                <Alert variant={message.type === "error" ? "destructive" : "default"}>
                  {message.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Knowledge Items List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Existing Knowledge Items
            </CardTitle>
            <CardDescription>
              {items.length > 0
                ? `${items.length} document${items.length !== 1 ? "s" : ""} in your knowledge base`
                : "Content added to your knowledge base"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No knowledge items yet. Add your first one above!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between p-4 border rounded-lg bg-white hover:border-gray-300 transition-colors"
                  >
                    <div className="flex-1 min-w-0 mr-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getSourceBadgeStyle(item.sourceType)}`}
                        >
                          {getSourceIcon(item.sourceType)}
                          {getSourceLabel(item.sourceType)}
                        </span>
                        {item.sourceName && (
                          <span className="text-xs text-gray-500 truncate max-w-[200px]">
                            {item.sourceType === "url" ? (
                              <a
                                href={item.sourceName}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-purple-600 transition-colors"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ExternalLink className="h-3 w-3" />
                                {formatSourceName(item)}
                              </a>
                            ) : (
                              item.sourceName
                            )}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {item.content}
                      </p>
                      {item.createdAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(item.createdAt).toLocaleDateString("vi-VN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
