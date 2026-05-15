"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Clock, Database, Cpu, Globe, Loader2, AlertTriangle } from "lucide-react";

interface ServiceStatus {
  name: string;
  status: "operational" | "degraded" | "down";
  description: string;
  icon: React.ElementType;
}

interface SystemStats {
  schoolsCount: number;
  totalKnowledgeItems: number;
  hasGeminiKey: boolean;
  hasCerebrasKey: boolean;
  hasTavilyKey: boolean;
  hasHuggingFaceKey: boolean;
}

export default function StatusPage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const statusRes = await fetch("/api/status");
        const statusData = await statusRes.json();

        if (statusData.success) {
          setStats({
            schoolsCount: statusData.data.schoolsCount,
            totalKnowledgeItems: statusData.data.totalKnowledgeItems,
            hasGeminiKey: statusData.data.geminiKey,
            hasCerebrasKey: statusData.data.cerebrasKey,
            hasTavilyKey: statusData.data.tavilyKey,
            hasHuggingFaceKey: statusData.data.huggingFaceKey,
          });
        } else {
          setStats({
            schoolsCount: 0,
            totalKnowledgeItems: 0,
            hasGeminiKey: false,
            hasCerebrasKey: false,
            hasTavilyKey: false,
            hasHuggingFaceKey: false,
          });
        }
      } catch (error) {
        console.error("Failed to load status:", error);
        setStats({
          schoolsCount: 0,
          totalKnowledgeItems: 0,
          hasGeminiKey: false,
          hasCerebrasKey: false,
          hasTavilyKey: false,
          hasHuggingFaceKey: false,
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const services: ServiceStatus[] = [
    {
      name: "Database (JSON)",
      status: stats && stats.schoolsCount > 0 ? "operational" : "degraded",
      description: stats && stats.schoolsCount > 0
        ? `${stats.schoolsCount} school(s) configured`
        : "No schools configured yet",
      icon: Database,
    },
    {
      name: "Vector Store",
      status: stats && stats.totalKnowledgeItems > 0 ? "operational" : "degraded",
      description: stats && stats.totalKnowledgeItems > 0
        ? `${stats.totalKnowledgeItems} knowledge items indexed`
        : "No knowledge items - add school information in Knowledge Base",
      icon: Database,
    },
    {
      name: "Cerebras API (RAG)",
      status: stats?.hasCerebrasKey ? "operational" : "degraded",
      description: stats?.hasCerebrasKey
        ? "RAG filtering operational"
        : "Not configured - using fallback filtering",
      icon: Cpu,
    },
    {
      name: "Gemini API (Chat)",
      status: stats?.hasGeminiKey ? "operational" : "down",
      description: stats?.hasGeminiKey
        ? "Chat responses working normally"
        : "REQUIRED: Gemini API key not set!",
      icon: Cpu,
    },
    {
      name: "Web Search",
      status: stats?.hasTavilyKey ? "operational" : "degraded",
      description: stats?.hasTavilyKey
        ? "Tavily API configured"
        : "Not configured - chatbot uses school data only",
      icon: Globe,
    },
  ];

  const allOperational = services.every((s) => s.status === "operational");
  const hasCriticalIssues = services.some((s) => s.status === "down");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "operational":
        return "bg-green-50 text-green-700 border-green-200";
      case "degraded":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "down":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">System Status</h1>
        <p className="text-gray-600 mt-2">
          Monitor the health of all services and components
        </p>
      </div>

      <div className="grid gap-6">
        <Alert
          variant={hasCriticalIssues ? "destructive" : "default"}
          className={
            allOperational
              ? "bg-green-50 border-green-200"
              : hasCriticalIssues
              ? "bg-red-50 border-red-200"
              : "bg-yellow-50 border-yellow-200"
          }
        >
          {allOperational ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : hasCriticalIssues ? (
            <XCircle className="h-4 w-4 text-red-500" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          )}
          <AlertDescription
            className={
              allOperational
                ? "text-green-800"
                : hasCriticalIssues
                ? "text-red-800"
                : "text-yellow-800"
            }
          >
            {allOperational
              ? "All systems are operational. The chatbot is ready to use."
              : hasCriticalIssues
              ? "Some critical services are down. Check the Gemini API configuration."
              : "Some optional services are not configured. The chatbot will still work with school data."}
          </AlertDescription>
        </Alert>

        <div className="grid gap-4 md:grid-cols-2">
          {services.map((service, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <service.icon className="h-4 w-4" />
                    {service.name}
                  </CardTitle>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                      service.status
                    )}`}
                  >
                    {service.status === "operational" ? (
                      <CheckCircle className="mr-1 h-3 w-3" />
                    ) : (
                      <XCircle className="mr-1 h-3 w-3" />
                    )}
                    {service.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Usage Statistics
            </CardTitle>
            <CardDescription>
              System usage and data overview
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.schoolsCount || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">Schools</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.totalKnowledgeItems || 0}
                </div>
                <p className="text-xs text-gray-500 mt-1">Knowledge Items</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.hasGeminiKey ? (
                    <CheckCircle className="h-5 w-5 text-green-500 inline" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 inline" />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Gemini API</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.hasTavilyKey ? (
                    <CheckCircle className="h-5 w-5 text-green-500 inline" />
                  ) : (
                    <span className="text-yellow-500">Optional</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Web Search</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4 text-center">
              Configure API keys in the .env file to enable all features.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
