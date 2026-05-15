"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Bot,
  Plus,
  Globe,
  Palette,
  MessageSquare,
  Trash2,
  Loader2,
  ExternalLink,
  FileText,
  Code,
  CheckCircle,
  AlertCircle,
  X,
  Save,
  ChevronRight,
  ChevronDown,
  Settings,
  BookOpen,
} from "lucide-react";

interface Chatbot {
  id: string;
  name: string;
  domain: string;
  primaryColor: string;
  botName: string;
  botAvatar: string;
  welcomeMessage: string;
  systemPrompt: string;
  createdAt: string;
  updatedAt: string;
}

type FormMode = "create" | "edit";

const defaultForm = {
  name: "",
  domain: "",
  primaryColor: "#2563eb",
  botName: "School Assistant",
  botAvatar: "",
  welcomeMessage: "Hello! How can I help you today?",
  systemPrompt: "You are a helpful assistant for a school. Be polite and concise.",
};

export default function BotsPage() {
  const [bots, setBots] = useState<Chatbot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadBots = async () => {
    try {
      const response = await fetch("/api/config");
      const data = await response.json();
      if (data.success) {
        setBots(data.schools);
      }
    } catch (error) {
      console.error("Failed to load chatbots:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBots();
  }, []);

  const handleCreate = () => {
    setFormMode("create");
    setEditingId(null);
    setFormData(defaultForm);
    setShowForm(true);
    setMessage(null);
  };

  const handleEdit = (bot: Chatbot) => {
    setFormMode("edit");
    setEditingId(bot.id);
    setFormData({
      name: bot.name,
      domain: bot.domain,
      primaryColor: bot.primaryColor,
      botName: bot.botName,
      botAvatar: bot.botAvatar,
      welcomeMessage: bot.welcomeMessage,
      systemPrompt: bot.systemPrompt,
    });
    setShowForm(true);
    setMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      let response;

      if (formMode === "create") {
        response = await fetch("/api/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        response = await fetch(`/api/config/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      const data = await response.json();

      if (data.success) {
        setMessage({
          type: "success",
          text: formMode === "create"
            ? "Chatbot created successfully!"
            : "Chatbot updated successfully!",
        });
        setShowForm(false);
        loadBots();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save chatbot" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const response = await fetch(`/api/config/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        setBots(bots.filter((b) => b.id !== id));
        setMessage({ type: "success", text: "Chatbot deleted successfully!" });
      } else {
        setMessage({ type: "error", text: data.error || "Failed to delete chatbot" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setDeleting(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chatbots</h1>
          <p className="text-gray-600 mt-2">
            Manage multiple chatbots for different schools or departments. Each chatbot is tied to a unique domain.
          </p>
        </div>
        <Button onClick={handleCreate} className="shrink-0">
          <Plus className="mr-2 h-4 w-4" />
          New Chatbot
        </Button>
      </div>

      {/* Message */}
      {message && (
        <div className="mb-6">
          <Alert variant={message.type === "error" ? "destructive" : "default"}>
            {message.type === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {formMode === "create" ? "Create New Chatbot" : "Edit Chatbot"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="botName">Bot Name *</Label>
                  <Input
                    id="botName"
                    value={formData.botName}
                    onChange={(e) => setFormData({ ...formData, botName: e.target.value })}
                    placeholder="e.g., School Assistant"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Theme Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      className="w-16 h-10"
                    />
                    <Input
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      placeholder="#2563eb"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">School Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Demo School"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain *</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="domain"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      placeholder="school.edu.vn"
                      className="pl-10"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Each domain can only have one chatbot
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="welcomeMessage">Welcome Message</Label>
                <Textarea
                  id="welcomeMessage"
                  value={formData.welcomeMessage}
                  onChange={(e) => setFormData({ ...formData, welcomeMessage: e.target.value })}
                  placeholder="Hello! How can I help you today?"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <Textarea
                  id="systemPrompt"
                  value={formData.systemPrompt}
                  onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
                  placeholder="You are a helpful assistant for..."
                  rows={4}
                />
                <p className="text-xs text-gray-500">
                  Sets the personality and behavior of the chatbot
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="botAvatar">Bot Avatar URL (optional)</Label>
                <Input
                  id="botAvatar"
                  value={formData.botAvatar}
                  onChange={(e) => setFormData({ ...formData, botAvatar: e.target.value })}
                  placeholder="https://example.com/avatar.png"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" /> {formMode === "create" ? "Create Chatbot" : "Save Changes"}</>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bots List */}
      {bots.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Bot className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">No chatbots yet</h3>
            <p className="text-sm text-gray-500 mb-6 text-center max-w-md">
              Create your first chatbot to get started. Each chatbot can be customized with its own knowledge base, appearance, and behavior.
            </p>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Chatbot
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {bots.map((bot) => (
            <Card
              key={bot.id}
              className="hover:shadow-md transition-all overflow-hidden"
            >
              {/* Card Header - Always visible */}
              <div
                className="p-5 flex items-center justify-between cursor-pointer"
                onClick={() => toggleExpand(bot.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {/* Bot Avatar */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-lg"
                    style={{ backgroundColor: bot.primaryColor }}
                  >
                    {bot.botAvatar ? (
                      <img src={bot.botAvatar} alt="" className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      bot.botName.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold text-gray-900 truncate">{bot.botName}</h3>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-sm text-gray-500 truncate">{bot.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <Globe className="h-3 w-3" />
                      <span className="truncate">{bot.domain}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <a
                    href={`/dashboard/knowledge?schoolId=${bot.id}`}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Knowledge Base"
                  >
                    <BookOpen className="h-4 w-4" />
                  </a>
                  <a
                    href={`/dashboard/integration?schoolId=${bot.id}`}
                    className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Integration"
                  >
                    <Code className="h-4 w-4" />
                  </a>
                  <button
                    onClick={() => handleEdit(bot)}
                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${bot.botName}"? This action cannot be undone.`)) {
                        handleDelete(bot.id);
                      }
                    }}
                    disabled={deleting === bot.id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    {deleting === bot.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                  <button className="p-2 text-gray-400 ml-1">
                    {expandedId === bot.id ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === bot.id && (
                <div className="border-t border-gray-100 bg-gray-50/50 px-5 py-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Bot Name:</span>
                      <p className="text-gray-900 font-medium">{bot.botName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">School:</span>
                      <p className="text-gray-900 font-medium">{bot.name}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Domain:</span>
                      <p className="text-gray-900 font-medium">{bot.domain}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Theme Color:</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div
                          className="w-5 h-5 rounded border border-gray-200"
                          style={{ backgroundColor: bot.primaryColor }}
                        />
                        <span className="text-gray-900 font-medium">{bot.primaryColor}</span>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Welcome Message:</span>
                      <p className="text-gray-900 mt-0.5">{bot.welcomeMessage}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">System Prompt:</span>
                      <p className="text-gray-900 mt-0.5 text-xs font-mono bg-gray-100 p-2 rounded">{bot.systemPrompt}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Created:</span>
                      <p className="text-gray-900">
                        {new Date(bot.createdAt).toLocaleDateString("vi-VN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
                    <a href={`/dashboard/knowledge?schoolId=${bot.id}`}>
                      <Button variant="outline" size="sm">
                        <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                        Knowledge Base
                      </Button>
                    </a>
                    <a href={`/dashboard/customization?schoolId=${bot.id}`}>
                      <Button variant="outline" size="sm">
                        <Palette className="mr-1.5 h-3.5 w-3.5" />
                        Customize
                      </Button>
                    </a>
                    <a href={`/dashboard/integration?schoolId=${bot.id}`}>
                      <Button variant="outline" size="sm">
                        <Code className="mr-1.5 h-3.5 w-3.5" />
                        Integration
                      </Button>
                    </a>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
