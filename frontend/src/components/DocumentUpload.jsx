import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { uploadDocument } from '../services/documentService';
import Card from './ui/Card';
import Badge from './ui/Badge';

const DocumentUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadedFile(file);
    setError(null);
    setSuccess(false);
    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await uploadDocument(file, 'default_user', (progress) => {
        setUploadProgress(progress);
      });

      setSuccess(true);
      setUploading(false);
      
      if (onUploadSuccess) {
        onUploadSuccess(result);
      }

      setTimeout(() => {
        setUploadedFile(null);
        setSuccess(false);
        setUploadProgress(0);
      }, 3000);

    } catch (err) {
      setError(err.message || 'Upload failed');
      setUploading(false);
      setUploadProgress(0);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled: uploading,
  });

  const clearFile = () => {
    setUploadedFile(null);
    setError(null);
    setSuccess(false);
    setUploadProgress(0);
  };

  return (
    <div className="relative group">
      {/* Glow effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-indigo-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
      
      <div className="relative bg-slate-900 ring-1 ring-white/10 rounded-3xl p-8 transition-all duration-300">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
            transition-all duration-500
            ${isDragActive 
              ? 'border-brand-500 bg-brand-500/10 scale-[1.02]' 
              : 'border-slate-700 hover:border-brand-500/50 hover:bg-white/5'
            }
            ${uploading ? 'cursor-not-allowed opacity-60' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center space-y-6">
            {!uploadedFile ? (
              <>
                <div className="relative">
                  <div className="absolute inset-0 bg-brand-500 blur-2xl opacity-20 animate-pulse"></div>
                  <div className="relative bg-gradient-to-br from-brand-500 to-indigo-600 p-5 rounded-2xl shadow-xl shadow-brand-500/20">
                    <Upload className="w-10 h-10 text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-black text-white tracking-tight">
                    {isDragActive ? 'Drop it like it\'s hot' : 'Upload Document'}
                  </p>
                  <p className="text-slate-400 font-medium tracking-wide">
                    Drag & drop or <span className="text-brand-400 underline decoration-brand-500/30 underline-offset-4">browse files</span>
                  </p>
                  <div className="flex items-center justify-center gap-4 pt-4">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-white/5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                       <Sparkles className="w-3 h-3 text-brand-400" />
                       PDF
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-white/5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                       TXT
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-white/5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                       MD
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="w-full max-w-md mx-auto">
                <div className="bg-slate-800/50 rounded-2xl p-5 border border-white/5 flex items-center justify-between shadow-inner">
                  <div className="flex items-center space-x-4 overflow-hidden">
                    <div className="bg-brand-500/20 p-3 rounded-xl">
                      <FileText className="w-7 h-7 text-brand-400" />
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className="text-lg font-bold text-white truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        {(uploadedFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  
                  {success ? (
                    <div className="bg-green-500/20 p-2 rounded-full">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                  ) : error ? (
                    <div className="bg-red-500/20 p-2 rounded-full">
                      <AlertCircle className="w-6 h-6 text-red-400" />
                    </div>
                  ) : !uploading ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearFile();
                      }}
                      className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  ) : null}
                </div>

                {uploading && (
                  <div className="mt-8 space-y-3">
                    <div className="flex justify-between text-xs font-black text-brand-400 uppercase tracking-widest">
                      <span>Uploading Data</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-white/5 shadow-inner">
                      <div
                        className="bg-gradient-to-r from-brand-500 via-indigo-500 to-purple-500 h-full transition-all duration-300 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {success && (
                  <div className="mt-6 flex items-center justify-center space-x-2 text-green-400 animate-bounce">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm font-black uppercase tracking-widest">Success Refreshed!</span>
                  </div>
                )}

                {error && (
                  <div className="mt-6 flex items-center justify-center space-y-2 flex-col p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                    <div className="flex items-center gap-2">
                       <AlertCircle className="w-5 h-5" />
                       <span className="font-bold uppercase tracking-tight">Upload Failed</span>
                    </div>
                    <p className="text-xs opacity-70">{error}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload;
