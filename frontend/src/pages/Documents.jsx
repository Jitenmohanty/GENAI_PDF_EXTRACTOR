import { useState } from 'react';
import DocumentUpload from '../components/DocumentUpload';
import DocumentList from '../components/DocumentList';

const Documents = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    // Trigger document list refresh
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Document Management</h1>
        <p className="text-slate-400">Upload and manage your knowledge base documents</p>
      </div>

      <DocumentUpload onUploadSuccess={handleUploadSuccess} />
      
      <DocumentList refreshTrigger={refreshTrigger} />
    </div>
  );
};

export default Documents;
