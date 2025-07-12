import { FileText, Users, GitFork, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

interface DashboardStats {
  totalDocuments: number;
  uniqueNames: number;
  totalConnections: number;
  lastUpdated: string;
}

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="text-center text-gray-500">
            No statistics available
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="p-6 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Documents</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalDocuments}</p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/20 rounded-full p-3">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="p-6 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Unique Names</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.uniqueNames}</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-full p-3">
              <Users className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="p-6 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Connections</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalConnections}</p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/20 rounded-full p-3">
              <GitFork className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="p-6 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Updated</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.lastUpdated}</p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/20 rounded-full p-3">
              <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
