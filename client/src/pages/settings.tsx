import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { 
  Settings as SettingsIcon, 
  Key, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Brain,
  Sparkles,
  Save
} from "lucide-react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  const { toast } = useToast();

  // Check if API key is configured
  const { data: aiStatus } = useQuery({
    queryKey: ['/api/ai/status'],
    queryFn: async () => {
      const response = await fetch('/api/ai/status');
      if (!response.ok) throw new Error('Failed to fetch AI status');
      return response.json();
    }
  });

  // Test AI connection
  const testAIMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "AI Connection Successful",
        description: "Your Gemini API key is working correctly"
      });
    },
    onError: (error) => {
      toast({
        title: "AI Connection Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Save API key
  const saveKeyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/ai/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "API Key Saved",
        description: "Your Gemini API key has been configured successfully"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai/status'] });
      setApiKey("");
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
    if (!apiKey.trim()) {
      toast({
        title: "API Key Required",
        description: "Please enter your Gemini API key",
        variant: "destructive"
      });
      return;
    }
    saveKeyMutation.mutate();
  };

  const handleTest = () => {
    if (!apiKey.trim()) {
      toast({
        title: "API Key Required",
        description: "Please enter your Gemini API key to test",
        variant: "destructive"
      });
      return;
    }
    testAIMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </Link>
            </div>
            <div className="flex items-center">
              <SettingsIcon className="h-8 w-8 text-blue-600 dark:text-blue-400 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">AI Settings</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* AI Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-blue-600" />
                AI Assistant Status
              </CardTitle>
              <CardDescription>
                Configure your AI assistant to enable advanced document analysis and pattern recognition
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3">
                {aiStatus?.configured ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-green-700 dark:text-green-300">AI Assistant is active and ready</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                    <span className="text-yellow-700 dark:text-yellow-300">AI Assistant not configured</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* API Key Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="h-5 w-5 mr-2 text-blue-600" />
                Gemini API Key
              </CardTitle>
              <CardDescription>
                Add your free Gemini API key to enable AI-powered document analysis and insights
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertDescription>
                  Get your free Gemini API key from <a href="https://ai.google.dev/gemini-api" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">Google AI Studio</a>. 
                  The free tier includes generous usage limits perfect for document analysis.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="apiKey"
                      type={isKeyVisible ? "text" : "password"}
                      placeholder="Enter your Gemini API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => setIsKeyVisible(!isKeyVisible)}
                      className="px-3"
                    >
                      {isKeyVisible ? "Hide" : "Show"}
                    </Button>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={handleTest}
                    disabled={testAIMutation.isPending}
                    variant="outline"
                    className="flex-1"
                  >
                    {testAIMutation.isPending ? "Testing..." : "Test Connection"}
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={saveKeyMutation.isPending}
                    className="flex-1"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {saveKeyMutation.isPending ? "Saving..." : "Save Key"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Features Overview */}
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Features</CardTitle>
              <CardDescription>
                Once configured, the AI assistant will provide these capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Document Analysis</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Automatic extraction of entities, topics, and sentiment from legal documents
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Pattern Recognition</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Identify recurring patterns and connections across document collections
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Network Insights</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Generate insights about relationship networks and potential risk factors
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">Smart Summaries</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Automatic document summarization and key finding extraction
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}