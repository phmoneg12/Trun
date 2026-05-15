"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Code, Copy, CheckCircle, ExternalLink, Bot, ChevronDown,
  Loader2, AlertCircle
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

export default function IntegrationPage() {
  const [bots, setBots] = useState<Chatbot[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [showBotSelector, setShowBotSelector] = useState(false);
  const [domain, setDomain] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [config, setConfig] = useState<{
    botName: string;
    primaryColor: string;
    welcomeMessage: string;
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/api/config");
        const data = await response.json();
        if (data.success && data.schools.length > 0) {
          setBots(data.schools);
          // Auto-select first bot
          const school = data.schools[0];
          selectBot(school);
        }
      } catch (error) {
        console.error("Failed to load config:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const selectBot = (bot: Chatbot) => {
    setSelectedBotId(bot.id);
    setDomain(bot.domain);
    setConfig({
      botName: bot.botName,
      primaryColor: bot.primaryColor,
      welcomeMessage: bot.welcomeMessage,
    });
    generateEmbedCode(bot.domain, bot.id);
    setShowBotSelector(false);
  };

  const generateEmbedCode = (domain: string, sId: string) => {
    const scriptUrl = `${window.location.origin}/widget.js`;
    let code = `<script src="${scriptUrl}"`;
    
    if (domain) {
      code += ` data-domain="${domain}"`;
    }
    if (sId) {
      code += ` data-school-id="${sId}"`;
    }
    
    code += `></script>`;
    setEmbedCode(code);
  };

  const handleDomainChange = (value: string) => {
    setDomain(value);
    if (selectedBotId) {
      generateEmbedCode(value, selectedBotId);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const selectedBot = bots.find((b) => b.id === selectedBotId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (bots.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Integration</h1>
          <p className="text-gray-600 mt-2">Add the chatbot to your school website with a single line of code.</p>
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
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Integration</h1>
        <p className="text-gray-600 mt-2">
          Add the chatbot to your school website with a single line of code.
        </p>
      </div>

      <div className="grid gap-6">
        {/* Bot Selector */}
        <div className="relative">
          <Label className="text-sm font-medium text-gray-700 mb-1.5 block">Select Chatbot to Integrate</Label>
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Embed Code
            </CardTitle>
            <CardDescription>
              Copy this script tag and add it to your website&apos;s HTML
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain">Your Website Domain</Label>
              <Input
                id="domain"
                value={domain}
                onChange={(e) => handleDomainChange(e.target.value)}
                placeholder="school.edu.vn"
              />
              <p className="text-xs text-gray-500">
                Enter your website domain to generate the correct embed code
              </p>
            </div>

            <div className="space-y-2">
              <Label>Embed Script</Label>
              <div className="relative">
                <pre className="p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-sm">
                  <code>{embedCode}</code>
                </pre>
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute top-2 right-2"
                  onClick={copyToClipboard}
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {copied && (
              <Alert variant="default">
                <AlertDescription className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Code copied to clipboard!
                </AlertDescription>
              </Alert>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                Installation Instructions
              </h4>
              <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                <li>Copy the embed code above</li>
                <li>Open your school website&apos;s HTML file or CMS</li>
                <li>Paste the code before the closing &lt;/body&gt; tag</li>
                <li>Save and publish your website</li>
                <li>The chatbot will appear as a floating button in the bottom-right corner</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        {config && (
          <Card>
            <CardHeader>
              <CardTitle>Chatbot Preview</CardTitle>
              <CardDescription>
                This is how your chatbot will appear on your website
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="border-2 border-dashed rounded-lg p-8 text-center"
                style={{ borderColor: config.primaryColor }}
              >
                <div
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  <span className="text-2xl text-white font-bold">
                    {config.botName.charAt(0)}
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2">{config.botName}</h3>
                <p className="text-gray-600">{config.welcomeMessage}</p>
                <div className="mt-4">
                  <Button style={{ backgroundColor: config.primaryColor }} className="text-white">
                    Chat Now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
