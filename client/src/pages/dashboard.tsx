import { useState } from "react";
import { FileText, Menu, X, Upload, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import DisclaimerBanner from "@/components/disclaimer-banner";
import StatsCards from "@/components/stats-cards";
import SearchSection from "@/components/search-section";
import DocumentList from "@/components/document-list";
import NameAnalysis from "@/components/name-analysis";
import NetworkVisualization from "@/components/network-visualization";
import TimelineView from "@/components/timeline-view";
import ExportSection from "@/components/export-section";
import AIInsights from "@/components/ai-insights";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (query: string, filter: string) => {
    setSearchQuery(query);
    setSearchFilter(filter);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Legal Document Analysis Platform</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <button 
                onClick={() => scrollToSection('dashboard')}
                className="text-blue-600 dark:text-blue-400 font-medium border-b-2 border-blue-600 dark:border-blue-400 pb-1"
              >
                Dashboard
              </button>
              <Link href="/import" className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Import
              </Link>
              <button 
                onClick={() => scrollToSection('documents')}
                className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Documents
              </button>
              <button 
                onClick={() => scrollToSection('network')}
                className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Network
              </button>
              <button 
                onClick={() => scrollToSection('timeline')}
                className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Timeline
              </button>
              <button 
                onClick={() => scrollToSection('export')}
                className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Export
              </button>
              <Link href="/settings" className="text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Settings
              </Link>
            </nav>
            <div className="md:hidden">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="px-4 py-2 space-y-1">
              <button 
                onClick={() => scrollToSection('dashboard')}
                className="block w-full text-left px-3 py-2 text-blue-600 dark:text-blue-400 font-medium"
              >
                Dashboard
              </button>
              <Link href="/import" className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                Import
              </Link>
              <button 
                onClick={() => scrollToSection('documents')}
                className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
                Documents
              </button>
              <button 
                onClick={() => scrollToSection('network')}
                className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
                Network
              </button>
              <button 
                onClick={() => scrollToSection('timeline')}
                className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
                Timeline
              </button>
              <button 
                onClick={() => scrollToSection('export')}
                className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
                Export
              </button>
              <Link href="/settings" className="block w-full text-left px-3 py-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                Settings
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Disclaimer Banner */}
      <DisclaimerBanner />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dashboard Overview */}
        <section id="dashboard" className="mb-12">
          <StatsCards />
        </section>

        {/* Quick Actions */}
        <div className="mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Add new documents to your analysis platform</p>
                </div>
                <Link href="/import">
                  <Button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Documents
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Section */}
        <SearchSection onSearch={handleSearch} />

        {/* AI Insights Section */}
        <section id="ai-insights" className="mb-12">
          <AIInsights />
        </section>

        {/* Document Analysis Section */}
        <section id="documents" className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <DocumentList searchQuery={searchQuery} filter={searchFilter} />
            <NameAnalysis />
          </div>
        </section>

        {/* Network Visualization */}
        <section id="network" className="mb-12">
          <NetworkVisualization />
        </section>

        {/* Timeline Section */}
        <section id="timeline" className="mb-12">
          <TimelineView />
        </section>

        {/* Export Section */}
        <section id="export" className="mb-12">
          <ExportSection />
        </section>

        {/* Source Attribution */}
        <Card className="bg-gray-50 dark:bg-gray-800">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">Data Sources & Attribution</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Primary Sources</h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• U.S. Department of Justice releases</li>
                  <li>• Federal court document unseals</li>
                  <li>• Public flight manifest records</li>
                  <li>• Verified legal depositions</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Verification Methods</h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Cross-reference with court records</li>
                  <li>• Multiple source confirmation</li>
                  <li>• Legal document authentication</li>
                  <li>• Date and context validation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              This platform is for educational and research purposes only. All data is sourced from publicly available legal documents.
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Last updated: {new Date().toLocaleDateString()} | Version 1.2.3
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
