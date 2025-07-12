import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, FileCode, FileImage } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ExportSection() {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const handleExport = async (format: 'csv' | 'json' | 'pdf') => {
    setLoading(format);
    try {
      const response = await fetch(`/api/export/${format}`);
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `legal-documents.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Successful",
        description: `Data exported as ${format.toUpperCase()} file`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold">Data Export</h2>
      </div>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CSV Export */}
          <div className="text-center p-6 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
            <FileText className="h-12 w-12 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
            <h3 className="text-lg font-medium mb-2">CSV Export</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Export all data in CSV format for analysis</p>
            <Button 
              onClick={() => handleExport('csv')}
              disabled={loading === 'csv'}
              className="w-full"
            >
              {loading === 'csv' ? 'Exporting...' : 'Download CSV'}
            </Button>
          </div>
          
          {/* JSON Export */}
          <div className="text-center p-6 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-500 dark:hover:border-gray-400 transition-colors">
            <FileCode className="h-12 w-12 text-gray-600 dark:text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-medium mb-2">JSON Export</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Structured data export for developers</p>
            <Button 
              onClick={() => handleExport('json')}
              disabled={loading === 'json'}
              variant="outline"
              className="w-full"
            >
              {loading === 'json' ? 'Exporting...' : 'Download JSON'}
            </Button>
          </div>
          
          {/* PDF Export */}
          <div className="text-center p-6 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-orange-500 dark:hover:border-orange-400 transition-colors">
            <FileImage className="h-12 w-12 text-orange-600 dark:text-orange-400 mx-auto mb-3" />
            <h3 className="text-lg font-medium mb-2">PDF Report</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Comprehensive analysis report</p>
            <Button 
              onClick={() => handleExport('pdf')}
              disabled={loading === 'pdf'}
              className="w-full bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600"
            >
              {loading === 'pdf' ? 'Generating...' : 'Generate PDF'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
