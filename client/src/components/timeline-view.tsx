import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TimelineEvent } from "@shared/schema";

export default function TimelineView() {
  const { data: events, isLoading, error } = useQuery<TimelineEvent[]>({
    queryKey: ['/api/timeline'],
  });

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'document_release':
        return 'bg-green-500';
      case 'court_filing':
        return 'bg-yellow-500';
      case 'flight_record':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getEventBadgeColor = (eventType: string) => {
    switch (eventType) {
      case 'document_release':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'court_filing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'flight_record':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Case Timeline</h2>
        </div>
        <CardContent className="p-6">
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="relative flex items-start space-x-4">
                  <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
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
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Case Timeline</h2>
        </div>
        <CardContent className="p-6">
          <div className="text-center text-red-500">
            Error loading timeline events. Please try again.
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!events || events.length === 0) {
    return (
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">Case Timeline</h2>
        </div>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            No timeline events found.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold">Case Timeline</h2>
      </div>
      <CardContent className="p-6">
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300 dark:bg-gray-600"></div>
          
          {/* Timeline Events */}
          <div className="space-y-6">
            {events.map((event, index) => (
              <div key={event.id} className="relative flex items-start space-x-4">
                <div className={`relative z-10 w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 shadow ${getEventColor(event.eventType)}`}></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{event.title}</p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(event.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{event.description}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge className={getEventBadgeColor(event.eventType)}>
                      {event.eventType.split('_').map(word => 
                        word.charAt(0).toUpperCase() + word.slice(1)
                      ).join(' ')}
                    </Badge>
                    {event.metadata && (event.metadata as any).documentId && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {(event.metadata as any).documentId}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
