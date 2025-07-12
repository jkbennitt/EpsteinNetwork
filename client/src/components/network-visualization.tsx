import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Maximize2, Download, GitFork } from "lucide-react";
import { useState } from "react";

interface NetworkData {
  nodes: Array<{
    id: string;
    name: string;
    mentionCount: number;
    type: string;
  }>;
  edges: Array<{
    source: string;
    target: string;
    weight: number;
    type: string;
  }>;
}

export default function NetworkVisualization() {
  const [layout, setLayout] = useState("force-directed");
  const [filter, setFilter] = useState("all");

  const { data: networkData, isLoading, error } = useQuery<NetworkData>({
    queryKey: ['/api/network', { layout, filter }],
  });

  const handleFullscreen = () => {
    // TODO: Implement fullscreen network view
    console.log("Opening fullscreen network view");
  };

  const handleExport = () => {
    // TODO: Implement network export
    console.log("Exporting network data");
  };

  if (isLoading) {
    return (
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Network Analysis</h2>
            <div className="flex items-center space-x-2">
              <Button disabled size="sm">
                <Maximize2 className="h-4 w-4 mr-1" />
                Fullscreen
              </Button>
              <Button disabled variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="h-96 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500 dark:text-gray-400">Loading network data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Network Analysis</h2>
        </div>
        <CardContent className="p-6">
          <div className="h-96 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-500 mb-2">Error loading network data</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Please try again later</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Network Analysis</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={handleFullscreen} size="sm">
              <Maximize2 className="h-4 w-4 mr-1" />
              Fullscreen
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
      </div>
      <CardContent className="p-6">
        <div className="h-96 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
          <div className="text-center">
            <GitFork className="h-16 w-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 mb-2">Network Visualization</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">Interactive graph showing documented connections between individuals</p>
            {networkData && (
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                {networkData.nodes.length} nodes, {networkData.edges.length} connections
              </p>
            )}
          </div>
        </div>
        
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Layout:</span>
              <Select value={layout} onValueChange={setLayout}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="force-directed">Force-directed</SelectItem>
                  <SelectItem value="circular">Circular</SelectItem>
                  <SelectItem value="hierarchical">Hierarchical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Filter:</span>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All connections</SelectItem>
                  <SelectItem value="direct">Direct only</SelectItem>
                  <SelectItem value="strong">Strong ties (3+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Nodes: {networkData?.nodes.length || 0}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Edges: {networkData?.edges.length || 0}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
