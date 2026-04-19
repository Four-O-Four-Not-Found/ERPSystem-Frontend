import React, { useRef } from "react";
import { Upload, X, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";

interface CSVImporterProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => Promise<void>;
  title: string;
  templateUrl?: string;
  isUploading?: boolean;
}

const CSVImporter: React.FC<CSVImporterProps> = ({
  isOpen,
  onClose,
  onUpload,
  title,
  templateUrl,
  isUploading = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = React.useState("");

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    try {
      await onUpload(selectedFile);
      setStatus('success');
      setMessage("Bulk data processing synchronized successfully.");
      setTimeout(onClose, 2000);
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || "Failed to process CSV data structure.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{title}</h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Bulk Data Synchronization</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {templateUrl && (
          <div className="px-6 py-3 bg-blue-50/50 border-b border-blue-100 flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Structure Reference Required</span>
            <a 
              href={templateUrl} 
              download 
              className="text-[10px] font-black uppercase tracking-widest text-blue-700 hover:underline flex items-center gap-2"
            >
              <FileText size={12} />
              Download Schema Template
            </a>
          </div>
        )}

        <div className="p-8 space-y-6">
          {!selectedFile ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center gap-4 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer group"
            >
              <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                <Upload size={28} />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-slate-900">Drop CSV file here</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">or click to browse filesystem</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept=".csv" 
                className="hidden" 
              />
            </div>
          ) : (
            <div className="bg-slate-50 rounded-2xl p-6 flex items-center gap-4 border border-slate-100">
              <div className="h-12 w-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-500 shadow-sm">
                <FileText size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{selectedFile.name}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
              </div>
              <button 
                onClick={() => setSelectedFile(null)}
                className="p-2 hover:bg-white hover:text-rose-500 rounded-lg transition-all"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {status !== 'idle' && (
            <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-bold ${
              status === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
            }`}>
              {status === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {message}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <B.Button 
            variant="secondary" 
            className="flex-1" 
            onClick={onClose}
          >
            Cancel
          </B.Button>
          <B.Button 
            variant="primary" 
            className="flex-1" 
            disabled={!selectedFile || isUploading}
            onClick={handleUpload}
          >
            {isUploading ? "Processing..." : "Sync Data"}
          </B.Button>
        </div>
      </div>
    </div>
  );
};

export default CSVImporter;
