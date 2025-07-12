import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Eye, 
  Zap,
  Settings,
  RefreshCw,
  FileSearch,
  Network,
  Target
} from "lucide-react";

interface AIInsightsProps {
  networkData?: {
    nodes: Array<{ id: string; name: string; mentionCount: number; type: string }>;
    edges: Array<{ source: string; target: string; weight: number; type: string }>;
  };
}

export default function AIInsights({ networkData }: AIInsightsProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { toast } = useToast();

  // Check if AI is configured
  const { data: aiStatus } = useQuery({
    queryKey: ['/api/ai/status'],
    queryFn: async () => {
      const response = await fetch('/api/ai/status');
      if (!response.ok) throw new Error('Failed to fetch AI status');
      return response.json();
    }
  });

  // Generate insights mutation
  const generateInsightsMutation = useMutation({
    mutationFn: async () => {
      if (!networkData) {
        throw new Error('No network data available for analysis');
      }

      const response = await apiRequest('/api/ai/generate-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ networkData })
      });
      return response.json();
    },
    onError: (error) => {
      toast({
        title: "AI Analysis Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Pattern analysis mutation
  const findPatternsMutation = useMutation({
    mutationFn: async () => {
      // Get sample documents for pattern analysis
      const response = await apiRequest('/api/ai/find-patterns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          documents: [
            { id: 1, title: "Sample Document", content: "Sample content for pattern analysis" }
          ] 
        })
      });
      return response.json();
    },
    onError: (error) => {
      toast({
        title: "Pattern Analysis Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleGenerateInsights = () => {
    if (!aiStatus?.configured) {
      toast({
        title: "AI Not Configured",
        description: "Please configure your Gemini API key in settings first",
        variant: "destructive"
      });
      return;
    }
    generateInsightsMutation.mutate();
  };

  const handleFindPatterns = () => {
    if (!aiStatus?.configured) {
      toast({
        title: "AI Not Configured",
        description: "Please configure your Gemini API key in settings first",
        variant: "destructive"
      });
      return;
    }
    findPatternsMutation.mutate();
  };

  if (!aiStatus?.configured) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2 text-blue-600" />
            AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription>
              Enable AI-powered document analysis and pattern recognition by configuring your Gemini API key.
              <Link href="/settings" className="ml-2 text-blue-600 hover:text-blue-700 underline">
                Configure AI Settings
              </Link>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Brain className="h-5 w-5 mr-2 text-blue-600" />
            AI-Powered Insights
          </div>
          <Badge variant="secondary" className="text-green-600">
            <Zap className="h-3 w-3 mr-1" />
            Active
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Button
            onClick={handleGenerateInsights}
            disabled={generateInsightsMutation.isPending || !networkData}
            variant="outline"
            className="flex items-center justify-center"
          >
            <Network className="h-4 w-4 mr-2" />
            {generateInsightsMutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              "Analyze Network"
            )}
          </Button>
          <Button
            onClick={handleFindPatterns}
            disabled={findPatternsMutation.isPending}
            variant="outline"
            className="flex items-center justify-center"
          >
            <FileSearch className="h-4 w-4 mr-2" />
            {findPatternsMutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              "Find Patterns"
            )}
          </Button>
        </div>

        {/* Insights Results */}
        {generateInsightsMutation.data && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900 dark:text-white">Network Analysis Results</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                <Eye className="h-4 w-4 mr-1" />
                {showDetails ? "Hide" : "Show"} Details
              </Button>
            </div>

            {/* Key Insights */}
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">Key Insights</h5>
              <div className="space-y-2">
                {generateInsightsMutation.data.insights?.map((insight: string, index: number) => (
                  <div key={index} className="flex items-start space-x-2">
                    <TrendingUp className="h-4 w-4 mt-0.5 text-blue-500" />
                    <p className="text-sm text-gray-600 dark:text-gray-300">{insight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Factors */}
            {generateInsightsMutation.data.riskFactors?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">Risk Factors</h5>
                <div className="space-y-2">
                  {generateInsightsMutation.data.riskFactors.map((risk: any, index: number) => (
                    <div key={index} className="flex items-start space-x-2">
                      <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                        risk.severity === 'high' ? 'text-red-500' : 
                        risk.severity === 'medium' ? 'text-yellow-500' : 'text-green-500'
                      }`} />
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{risk.factor}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{risk.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {showDetails && generateInsightsMutation.data.recommendations?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">Recommendations</h5>
                <div className="space-y-2">
                  {generateInsightsMutation.data.recommendations.map((rec: string, index: number) => (
                    <div key={index} className="flex items-start space-x-2">
                      <Target className="h-4 w-4 mt-0.5 text-green-500" />
                      <p className="text-sm text-gray-600 dark:text-gray-300">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pattern Results */}
        {findPatternsMutation.data && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 dark:text-white">Pattern Analysis Results</h4>
            
            {findPatternsMutation.data.patterns?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">Patterns Found</h5>
                <div className="space-y-2">
                  {findPatternsMutation.data.patterns.map((pattern: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{pattern.type}</span>
                        <Badge variant="outline">
                          {Math.round(pattern.confidence * 100)}% confidence
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{pattern.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Loading States */}
        {(generateInsightsMutation.isPending || findPatternsMutation.isPending) && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}