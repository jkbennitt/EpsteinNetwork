import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, FileImage, Users, ChevronRight } from "lucide-react";
import { Document } from "@shared/schema";

interface DocumentListProps {
  searchQuery?: string;
  filter?: string;
}

export default function DocumentList({ searchQuery, filter }: DocumentListProps) {
  const { data: documents, isLoading, error } = useQuery<Document[]>({
    queryKey: ['/api/documents', { search: searchQuery, type: filter }],
  });

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'court_filing':
        return <FileText className="h-4 w-4" />;
      case 'flight_log':
        return <FileImage className="h-4 w-4" />;
      case 'contact_list':
        return <Users className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'pending':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start space-x-3 p-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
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
        <CardContent className="p-6">
          <div className="text-center text-red-500">
            Error loading documents. Please try again.
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            No documents found matching your search criteria.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold">Recent Documents</h2>
      </div>
      <CardContent className="p-6">
        <div className="space-y-4">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer">
              <div className={`rounded-full p-2 flex-shrink-0 ${
                doc.type === 'court_filing' ? 'bg-blue-100 dark:bg-blue-900/20' :
                doc.type === 'flight_log' ? 'bg-gray-100 dark:bg-gray-800' :
                'bg-orange-100 dark:bg-orange-900/20'
              }`}>
                <div className={`${
                  doc.type === 'court_filing' ? 'text-blue-600 dark:text-blue-400' :
                  doc.type === 'flight_log' ? 'text-gray-600 dark:text-gray-400' :
                  'text-orange-600 dark:text-orange-400'
                }`}>
                  {getDocumentIcon(doc.type)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{doc.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{doc.documentId}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {doc.dateField && `Filed: ${new Date(doc.dateField).toLocaleDateString()}`}
                  {doc.pages && ` • ${doc.pages} pages`}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(doc.status)}>
                  {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </Badge>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
