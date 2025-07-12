import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { User } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Name } from "@shared/schema";

export default function NameAnalysis() {
  const { data: names, isLoading, error } = useQuery<Name[]>({
    queryKey: ['/api/names', { limit: 10 }],
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                      <div className="h-3 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-500">
            Error loading names. Please try again.
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!names || names.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            No names found in the database.
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxMentions = Math.max(...names.map(name => name.mentionCount));

  return (
    <Card>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold">Frequently Mentioned Names</h2>
      </div>
      <CardContent className="p-6">
        <div className="space-y-4">
          {names.map((name, index) => {
            const percentage = (name.mentionCount / maxMentions) * 100;
            const colorClass = 
              index === 0 ? 'bg-blue-100 dark:bg-blue-900/20' :
              index === 1 ? 'bg-gray-100 dark:bg-gray-800' :
              'bg-orange-100 dark:bg-orange-900/20';
            
            const iconColor = 
              index === 0 ? 'text-blue-600 dark:text-blue-400' :
              index === 1 ? 'text-gray-600 dark:text-gray-400' :
              'text-orange-600 dark:text-orange-400';

            return (
              <div key={name.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer">
                <div className="flex items-center space-x-3">
                  <div className={`rounded-full p-2 flex-shrink-0 ${colorClass}`}>
                    <User className={`h-4 w-4 ${iconColor}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{name.fullName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{name.mentionCount} document mentions</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Progress value={percentage} className="w-16" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{Math.round(percentage)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
