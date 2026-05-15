"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  Palette,
  Code,
  CheckCircle,
  Clock,
  Database,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface DashboardData {
  schoolsCount: number;
  knowledgeItemsCount: number;
  schoolName: string;
  configured: boolean;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const configRes = await fetch("/api/config");
        const configData = await configRes.json();

        if (configData.success && configData.schools.length > 0) {
          const school = configData.schools[0];
          const kbRes = await fetch(`/api/ingest?schoolId=${school.id}`);
          const kbData = await kbRes.json();

          setData({
            schoolsCount: configData.schools.length,
            knowledgeItemsCount: kbData.success ? kbData.items.length : 0,
            schoolName: school.name,
            configured: true,
          });
        } else {
          setData({
            schoolsCount: 0,
            knowledgeItemsCount: 0,
            schoolName: "",
            configured: false,
          });
        }
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
        setData({
          schoolsCount: 0,
          knowledgeItemsCount: 0,
          schoolName: "",
          configured: false,
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Unable to load dashboard data.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              School Chatbot Dashboard
            </h1>
            {data.configured && (
              <p className="text-sm text-gray-500 mt-0.5">
                {data.schoolName}
              </p>
            )}
          </div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
              data.configured
                ? "bg-green-50 text-green-700 ring-green-600/20"
                : "bg-yellow-50 text-yellow-700 ring-yellow-600/20"
            }`}
          >
            {data.configured ? (
              <>
                <CheckCircle className="mr-1 h-3 w-3" />
                Active
              </>
            ) : (
              <>
                <AlertCircle className="mr-1 h-3 w-3" />
                Not configured
              </>
            )}
          </span>
        </div>
        {!data.configured ? (
          <Card className="border-yellow-200 bg-yellow-50 mb-8">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-yellow-600 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-yellow-900 mb-1">
                    Welcome! Let&apos;s get started
                  </h3>
                  <p className="text-yellow-800 text-sm mb-4">
                    Your chatbot isn&apos;t configured yet. Set up your school
                    information and customize the bot appearance to get started.
                  </p>
                  <Link href="/dashboard/customization">
                    <Button>Set Up School</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Welcome back, {data.schoolName}
            </h2>
            <p className="text-gray-600">
              Manage your AI assistant. Upload knowledge, customize appearance,
              and embed the chatbot on your website.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/dashboard/knowledge">
            <Card className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Knowledge Base</CardTitle>
                  <FileText className="h-5 w-5 text-blue-500" />
                </div>
                <CardDescription>
                  Upload and manage school information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.knowledgeItemsCount} items
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Documents indexed and searchable
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/customization">
            <Card className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Customization</CardTitle>
                  <Palette className="h-5 w-5 text-purple-500" />
                </div>
                <CardDescription>
                  Personalize chatbot appearance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.configured ? "Customized" : "Default"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Colors, avatar, welcome message
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/integration">
            <Card className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Integration</CardTitle>
                  <Code className="h-5 w-5 text-emerald-500" />
                </div>
                <CardDescription>
                  Get embed code for your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {data.configured ? "Ready" : "Setup needed"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  One-line script tag
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/status">
            <Card className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Status</CardTitle>
                  <Database className="h-5 w-5 text-cyan-500" />
                </div>
                <CardDescription>
                  System health and usage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center gap-1">
                  <Clock className="h-5 w-5" />
                  Healthy
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  All services operational
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {data.knowledgeItemsCount === 0
                    ? "Add Your First Knowledge"
                    : "Add More Knowledge"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  {data.knowledgeItemsCount === 0
                    ? "Upload information about your school, programs, policies, and more."
                    : `You have ${data.knowledgeItemsCount} knowledge items. Add more to improve responses.`}
                </p>
                <Link href="/dashboard/knowledge">
                  <Button className="w-full">Go to Knowledge Base</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Customize Appearance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Match your school&apos;s brand colors and set your bot&apos;s
                  personality.
                </p>
                <Link href="/dashboard/customization">
                  <Button variant="outline" className="w-full">
                    Customize
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Get Embed Code</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Copy the script tag and add it to your school website.
                </p>
                <Link href="/dashboard/integration">
                  <Button variant="outline" className="w-full">
                    View Code
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
