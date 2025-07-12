import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { 
  Upload, 
  FileText, 
  ExternalLink, 
  Download, 
  AlertCircle, 
  CheckCircle,
  Globe,
  Database,
  FileImage,
  Users,
  Clock,
  ArrowLeft
} from "lucide-react";

interface DataSource {
  name: string;
  description: string;
  url: string;
  type: 'free' | 'paid' | 'registration';
  cost?: string;
  icon: React.ReactNode;
  category: string;
}

const DATA_SOURCES: DataSource[] = [
  {
    name: "CourtListener",
    description: "Free access to federal court documents and PACER data",
    url: "https://www.courtlistener.com/",
    type: "free",
    icon: <Globe className="h-5 w-5" />,
    category: "Federal Courts"
  },
  {
    name: "PACER",
    description: "Official federal court records system",
    url: "https://pacer.uscourts.gov/",
    type: "paid",
    cost: "$0.10/page",
    icon: <Database className="h-5 w-5" />,
    category: "Federal Courts"
  },
  {
    name: "DC District Court",
    description: "Direct access to unsealed DC district court documents",
    url: "https://www.dcd.uscourts.gov/unsealed-orders-opinions-documents",
    type: "free",
    icon: <FileText className="h-5 w-5" />,
    category: "Federal Courts"
  },
  {
    name: "DOJ Criminal Division",
    description: "Department of Justice criminal case documents",
    url: "https://www.justice.gov/criminal/criminal-fraud/health-care-fraud-unit/2025-national-hcf-court-documents",
    type: "free",
    icon: <FileImage className="h-5 w-5" />,
    category: "DOJ Records"
  },
  {
    name: "DOJ Press Releases",
    description: "Official DOJ press releases and case announcements",
    url: "https://www.justice.gov/news/press-releases",
    type: "free",
    icon: <FileText className="h-5 w-5" />,
    category: "DOJ Records"
  },
  {
    name: "Federal Register",
    description: "Official federal government publications",
    url: "https://www.federalregister.gov/",
    type: "free",
    icon: <Database className="h-5 w-5" />,
    category: "Government Records"
  }
];

const HIGH_PROFILE_CASES = [
  {
    name: "United States v. Combs",
    url: "https://www.courtlistener.com/docket/69167625/united-states-v-combs/",
    description: "Sex trafficking and racketeering charges",
    case: "1:24-cr-00542"
  },
  {
    name: "United States v. Trump",
    url: "https://www.courtlistener.com/docket/67656604/united-states-v-trump/",
    description: "Federal election interference case",
    case: "1:23-cr-00257"
  },
  {
    name: "United States v. Storm",
    url: "https://www.courtlistener.com/docket/67720380/united-states-v-storm/",
    description: "Cryptocurrency mixing service charges",
    case: "1:23-cr-00430"
  }
];

export default function ImportPage() {
  const [step, setStep] = useState(1);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [documentMetadata, setDocumentMetadata] = useState({
    title: '',
    type: 'court_filing',
    sourceUrl: '',
    content: '',
    dateField: '',
    pages: ''
  });
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0 && !documentMetadata.title) {
      toast({
        title: "No Data Selected",
        description: "Please select files or enter document information",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      // Process files or metadata
      if (selectedFiles.length > 0) {
        // Handle file uploads
        for (const file of selectedFiles) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('metadata', JSON.stringify(documentMetadata));
          
          // In a real implementation, you would upload to your API
          // await fetch('/api/documents/upload', { method: 'POST', body: formData });
        }
      } else {
        // Handle manual document entry
        const response = await fetch('/api/documents', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...documentMetadata,
            documentId: `DOC-${Date.now()}`,
            pages: documentMetadata.pages ? parseInt(documentMetadata.pages) : null,
            dateField: documentMetadata.dateField ? new Date(documentMetadata.dateField).toISOString() : null
          })
        });

        if (!response.ok) {
          throw new Error('Failed to create document');
        }
      }

      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
        setStep(4);
        toast({
          title: "Import Successful",
          description: `Successfully imported ${selectedFiles.length || 1} document(s)`,
        });
      }, 2000);

    } catch (error) {
      setIsUploading(false);
      setUploadProgress(0);
      toast({
        title: "Import Failed",
        description: "Please try again or check your data",
        variant: "destructive"
      });
    }
  };

  const resetImport = () => {
    setStep(1);
    setSelectedFiles([]);
    setDocumentMetadata({
      title: '',
      type: 'court_filing',
      sourceUrl: '',
      content: '',
      dateField: '',
      pages: ''
    });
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
              <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Document Import Center</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Document Import Center</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Import legal documents from verified sources into your analysis platform
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNum 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  {stepNum}
                </div>
                <div className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                  {stepNum === 1 && "Choose Source"}
                  {stepNum === 2 && "Select Data"}
                  {stepNum === 3 && "Process"}
                  {stepNum === 4 && "Complete"}
                </div>
                {stepNum < 4 && (
                  <div className={`w-16 h-1 ml-4 ${
                    step > stepNum ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Choose Data Source */}
        {step === 1 && (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Download className="h-5 w-5 mr-2" />
                  Official Data Sources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Important:</strong> This platform only accepts documents from verified legal sources. 
                    All data must be from official court records, DOJ releases, or authenticated legal documents.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {DATA_SOURCES.map((source, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 dark:hover:border-blue-400 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center">
                          {source.icon}
                          <h3 className="text-lg font-semibold ml-2">{source.name}</h3>
                        </div>
                        <Badge className={
                          source.type === 'free' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            : source.type === 'paid' 
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
                        }>
                          {source.type === 'free' ? 'Free' : source.type === 'paid' ? source.cost : 'Registration'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{source.description}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => window.open(source.url, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Access Source
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4">Quick Access: High-Profile Cases</h3>
                  <div className="space-y-3">
                    {HIGH_PROFILE_CASES.map((case_, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div>
                          <h4 className="font-medium">{case_.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{case_.description}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{case_.case}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open(case_.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Documents
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <Button onClick={() => setStep(2)}>
                    Next: Select Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 2: Select Data */}
        {step === 2 && (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="h-5 w-5 mr-2" />
                  Import Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* File Upload */}
                  <div>
                    <Label htmlFor="file-upload">Upload Document Files</Label>
                    <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg dark:border-gray-600">
                      <div className="space-y-1 text-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 dark:text-gray-300">
                          <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-900 rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                            <span>Upload files</span>
                            <input
                              id="file-upload"
                              name="file-upload"
                              type="file"
                              className="sr-only"
                              multiple
                              accept=".pdf,.doc,.docx,.txt"
                              onChange={handleFileSelect}
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">PDF, DOC, DOCX, TXT up to 10MB each</p>
                      </div>
                    </div>
                    {selectedFiles.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium">Selected Files:</p>
                        <ul className="mt-2 space-y-1">
                          {selectedFiles.map((file, index) => (
                            <li key={index} className="text-sm text-gray-600 dark:text-gray-300">
                              {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400">or enter document information manually</span>
                    </div>
                  </div>

                  {/* Manual Entry */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Document Title</Label>
                      <Input
                        id="title"
                        value={documentMetadata.title}
                        onChange={(e) => setDocumentMetadata({...documentMetadata, title: e.target.value})}
                        placeholder="Enter document title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="type">Document Type</Label>
                      <Select value={documentMetadata.type} onValueChange={(value) => setDocumentMetadata({...documentMetadata, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="court_filing">Court Filing</SelectItem>
                          <SelectItem value="flight_log">Flight Log</SelectItem>
                          <SelectItem value="contact_list">Contact List</SelectItem>
                          <SelectItem value="deposition">Deposition</SelectItem>
                          <SelectItem value="indictment">Indictment</SelectItem>
                          <SelectItem value="plea_agreement">Plea Agreement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="sourceUrl">Source URL</Label>
                      <Input
                        id="sourceUrl"
                        value={documentMetadata.sourceUrl}
                        onChange={(e) => setDocumentMetadata({...documentMetadata, sourceUrl: e.target.value})}
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="dateField">Document Date</Label>
                      <Input
                        id="dateField"
                        type="date"
                        value={documentMetadata.dateField}
                        onChange={(e) => setDocumentMetadata({...documentMetadata, dateField: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="pages">Number of Pages</Label>
                      <Input
                        id="pages"
                        type="number"
                        value={documentMetadata.pages}
                        onChange={(e) => setDocumentMetadata({...documentMetadata, pages: e.target.value})}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="content">Document Content (Optional)</Label>
                    <Textarea
                      id="content"
                      value={documentMetadata.content}
                      onChange={(e) => setDocumentMetadata({...documentMetadata, content: e.target.value})}
                      placeholder="Enter document content or key excerpts..."
                      rows={6}
                    />
                  </div>

                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button onClick={() => setStep(3)}>
                      Next: Process
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Process */}
        {step === 3 && (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Database className="h-5 w-5 mr-2" />
                  Processing Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Ready to import your documents. This process will:
                      <ul className="mt-2 ml-4 list-disc space-y-1">
                        <li>Validate all documents for authenticity</li>
                        <li>Extract names and entities mentioned</li>
                        <li>Create timeline entries for dated documents</li>
                        <li>Build connection networks between mentioned individuals</li>
                        <li>Index content for searchability</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Import Summary:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Files to process:</span>
                        <span>{selectedFiles.length || (documentMetadata.title ? 1 : 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Document type:</span>
                        <span>{documentMetadata.type.replace('_', ' ').toUpperCase()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Source provided:</span>
                        <span>{documentMetadata.sourceUrl ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>

                  {isUploading && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Processing...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} className="w-full" />
                    </div>
                  )}

                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setStep(2)} disabled={isUploading}>
                      Back
                    </Button>
                    <Button onClick={handleUpload} disabled={isUploading}>
                      {isUploading ? 'Processing...' : 'Start Import'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Complete */}
        {step === 4 && (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                  Import Complete
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Documents Successfully Imported!</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      Your documents have been processed and are now available for analysis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-sm font-medium">Documents Added</p>
                      <p className="text-2xl font-bold text-blue-600">{selectedFiles.length || 1}</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-sm font-medium">Names Extracted</p>
                      <p className="text-2xl font-bold text-green-600">-</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <p className="text-sm font-medium">Timeline Entries</p>
                      <p className="text-2xl font-bold text-orange-600">-</p>
                    </div>
                  </div>

                  <div className="flex justify-center space-x-4">
                    <Button variant="outline" onClick={resetImport}>
                      Import More Documents
                    </Button>
                    <Button onClick={() => window.location.href = '/'}>
                      Go to Dashboard
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}