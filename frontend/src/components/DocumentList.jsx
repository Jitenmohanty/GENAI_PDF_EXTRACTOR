import { useState, useEffect } from 'react';
import { FileText, Trash2, Search, Loader2, Calendar, User, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { getDocuments, deleteDocument } from '../services/documentService';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Input from './ui/Input';

const DocumentList = ({ refreshTrigger }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [refreshTrigger]);

  const handleDelete = async (documentId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    setDeleting(documentId);
    try {
      await deleteDocument(documentId);
      setDocuments(documents.filter(doc => doc._id !== documentId));
    } catch (err) {
      alert('Failed to delete document: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-brand-500 blur-2xl opacity-20 animate-pulse"></div>
          <Loader2 className="w-12 h-12 text-brand-500 animate-spin relative" />
        </div>
        <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Syncing Library...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Library</h2>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-brand-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.8)]"></span>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">
              {documents.length} Files Indexed
            </p>
          </div>
        </div>
        <div className="relative group w-full max-w-sm">
          <div className="absolute inset-0 bg-brand-500/10 rounded-2xl blur-lg transition-opacity opacity-0 group-hover:opacity-100"></div>
          <div className="relative flex items-center bg-slate-900 border border-white/5 rounded-2xl px-4 py-1 focus-within:border-brand-500/50 transition-all duration-300">
             <Search className="w-5 h-5 text-slate-500" />
             <input
               placeholder="Filter by filename..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="bg-transparent border-none focus:ring-0 text-white placeholder-slate-600 w-full py-3 h-full outline-none ml-2"
             />
          </div>
        </div>
      </div>

      {filteredDocuments.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/60 rounded-[2rem] py-20 px-6 text-center">
          <div className="bg-slate-800 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
            <FileText className="w-10 h-10 text-slate-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Documents Found</h3>
          <p className="text-slate-500 font-medium">Try uploading a new file or changing your search.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredDocuments.map((doc) => (
            <div
              key={doc._id}
              className="group relative bg-slate-900/60 border border-white/5 rounded-3xl p-6 transition-all duration-300 hover:bg-slate-900 hover:border-brand-500/20"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6 overflow-hidden">
                   <div className="bg-slate-800 group-hover:bg-brand-500/10 p-4 rounded-2xl transition-colors duration-300">
                      <FileText className="w-8 h-8 text-slate-400 group-hover:text-brand-400" />
                   </div>
                   <div className="overflow-hidden space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-bold text-white truncate tracking-tight">{doc.filename}</h3>
                        <Badge variant={doc.file_type === '.pdf' ? 'danger' : doc.file_type === '.txt' ? 'info' : 'success'}>
                           {doc.file_type.replace('.', '')}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {format(new Date(doc.created_at), 'dd MMM yy')}</div>
                        <div className="flex items-center gap-1.5"><User className="w-3 h-3" /> {doc.uploaded_by}</div>
                        <div>{(doc.file_size / 1024).toFixed(1)} KB</div>
                        <div>{doc.total_chunks} Segments</div>
                      </div>
                   </div>
                </div>

                <div className="flex items-center gap-3">
                   <button
                     onClick={() => handleDelete(doc._id)}
                     disabled={deleting === doc._id}
                     className="p-3 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/10 rounded-2xl transition-all duration-300"
                   >
                     {deleting === doc._id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                   </button>
                   <div className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/5 group-hover:bg-brand-500/20 group-hover:text-brand-400 transition-all duration-500">
                      <ArrowRight className="w-5 h-5" />
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentList;
