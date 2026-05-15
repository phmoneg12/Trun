"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Palette, Save, Loader2, Bot, ChevronDown,
  CheckCircle, AlertCircle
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
}

export default function CustomizationPage() {
  const [bots, setBots] = useState<Chatbot[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [showBotSelector, setShowBotSelector] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    domain: "",
    primaryColor: "#2563eb",
    botName: "School Assistant",
    botAvatar: "",
    welcomeMessage: "Hello! How can I help you today?",
    systemPrompt: "You are a helpful assistant for a school. Be polite and concise.",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    loadBots();
  }, []);

  const loadBots = async () => {
    try {
      const response = await fetch("/api/config");
      const data = await response.json();
      if (data.success && data.schools.length > 0) {
        setBots(data.schools);
        // Auto-select first bot if none selected
        if (!selectedBotId || !data.schools.find((s: Chatbot) => s.id === selectedBotId)) {
          setSelectedBotId(data.schools[0].id);
          loadBotConfig(data.schools[0]);
        } else {
          // Reload currently selected
          const current = data.schools.find((s: Chatbot) => s.id === selectedBotId);
          if (current) loadBotConfig(current);
        }
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Failed to load config:", error);
      setIsLoading(false);
    }
  };

  const loadBotConfig = (bot: Chatbot) => {
    setFormData({
      name: bot.name,
      domain: bot.domain,
      primaryColor: bot.primaryColor,
      botName: bot.botName,
      botAvatar: bot.botAvatar,
      welcomeMessage: bot.welcomeMessage,
      systemPrompt: bot.systemPrompt,
    });
    setIsLoading(false);
  };

  const selectBot = (bot: Chatbot) => {
    setSelectedBotId(bot.id);
    loadBotConfig(bot);
    setShowBotSelector(false);
    setMessage(null);
  };

  const selectedBot = bots.find((b) => b.id === selectedBotId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBotId) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/config/${selectedBotId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: "success", text: "Configuration saved successfully!" });
        loadBots();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save configuration" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error occurred" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (bots.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Customization</h1>
          <p className="text-gray-600 mt-2">Personalize your chatbot's appearance and behavior.</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No chatbots found. Please create one first in the{" "}
            <a href="/dashboard/bots" className="font-medium underline">Chatbots</a> section.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Customization</h1>
        <p className="text-gray-600 mt-2">
          Personalize your chatbot&apos;s appearance and behavior to match your school&apos;s brand.
        </p>
      </div>

      {/* Bot Selector */}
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
                onClick={() => selectBot(bot)}
                className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left ${
                  bot.id === selectedBotId ? "bg-purple-50" : ""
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
                {bot.id === selectedBotId && (
                  <CheckCircle className="h-4 w-4 text-purple-600 ml-auto" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance Settings
              </CardTitle>
              <CardDescription>
                Customize the look and feel of your chatbot
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="botName">Bot Name</Label>
                  <Input
                    id="botName"
                    value={formData.botName}
                    onChange={(e) => setFormData({ ...formData, botName: e.target.value })}
                    placeholder="e.g., School Assistant"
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

              <div className="space-y-2">
                <Label htmlFor="name">School Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Demo School"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="domain">School Domain</Label>
                <Input
                  id="domain"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder="e.g., school.edu.vn"
                />
                <p className="text-xs text-gray-500">
                  Only requests from this domain will be able to use the chatbot
                </p>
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
                <Label htmlFor="botAvatar">Bot Avatar URL (optional)</Label>
                <Input
                  id="botAvatar"
                  value={formData.botAvatar}
                  onChange={(e) => setFormData({ ...formData, botAvatar: e.target.value })}
                  placeholder="https://example.com/avatar.png"
                />
                <p className="text-xs text-gray-500">
                  URL to an image that will be displayed as the bot avatar
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bot Behavior</CardTitle>
              <CardDescription>
                Define how your chatbot responds to users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <Textarea
                  id="systemPrompt"
                  value={formData.systemPrompt}
                  onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
                  placeholder="You are a helpful assistant for [School Name]..."
                  rows={4}
                />
                <p className="text-xs text-gray-500">
                  This prompt sets the personality and behavior of the chatbot
                </p>
              </div>
            </CardContent>
          </Card>

          {message && (
            <Alert variant={message.type === "error" ? "destructive" : "default"}>
              {message.type === "success" ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Update Configuration
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
