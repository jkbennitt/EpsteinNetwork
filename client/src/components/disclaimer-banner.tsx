import { AlertTriangle } from "lucide-react";

export default function DisclaimerBanner() {
  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-yellow-400 dark:text-yellow-600 mr-3" />
          <p className="text-sm text-gray-800 dark:text-gray-200">
            <strong>Important Disclaimer:</strong> This platform analyzes publicly available court documents and legal filings. 
            Association or mention in documents does not imply guilt or wrongdoing. All data is sourced from verified legal records.
          </p>
        </div>
      </div>
    </div>
  );
}
