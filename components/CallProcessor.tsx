
import React, { useState } from 'react';
import { Rule, CallRecord } from '../types';
import { analyzeCallRecording } from '../services/geminiService';

interface CallProcessorProps {
  rules: Rule[];
  onCallProcessed: (record: CallRecord) => void;
  onViewResults: () => void;
}

const CallProcessor: React.FC<CallProcessorProps> = ({ rules, onCallProcessed, onViewResults }) => {
  const [queue, setQueue] = useState<CallRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // FIX: Cast to File[] to resolve 'unknown' type errors in map and forEach loops.
    const files = Array.from(e.target.files || []) as File[];
    const newRecords: CallRecord[] = files.map(file => ({
      // Use substring to avoid potential 'unknown' member issues with deprecated methods
      id: Math.random().toString(36).substring(2, 11),
      fileName: file.name,
      status: 'pending',
    }));

    setQueue(prev => [...prev, ...newRecords]);
    
    // Auto-process files
    files.forEach((file, idx) => {
      const recordId = newRecords[idx].id;
      processFile(file, recordId);
    });
  };

  const processFile = async (file: File, id: string) => {
    setIsProcessing(true);
    updateStatus(id, 'processing');

    try {
      const base64 = await fileToBase64(file);
      const results = await analyzeCallRecording(base64, file.type, rules);
      
      const updatedRecord: CallRecord = {
        id,
        fileName: file.name,
        status: 'completed',
        results,
        processedAt: new Date().toISOString()
      };
      
      updateStatus(id, 'completed', results);
      onCallProcessed(updatedRecord);
    } catch (error) {
      console.error(error);
      updateStatus(id, 'error', undefined, "Failed to analyze audio.");
    } finally {
      setIsProcessing(false);
    }
  };

  const updateStatus = (id: string, status: CallRecord['status'], results?: any, error?: string) => {
    setQueue(prev => prev.map(r => r.id === id ? { ...r, status, results, error, processedAt: status === 'completed' ? new Date().toISOString() : undefined } : r));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-900">Process Recordings</h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          Upload audio files (MP3, WAV, M4A) to run an automated compliance audit against your defined rules.
        </p>
      </div>

      <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-slate-300 hover:border-indigo-400 transition-all text-center group cursor-pointer relative">
        <input
          type="file"
          multiple
          accept="audio/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileUpload}
          disabled={rules.length === 0}
        />
        <div className="space-y-4">
          <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-indigo-600 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-700">Click or drag files to upload</p>
            <p className="text-slate-500 text-sm">Supports multiple audio recordings</p>
          </div>
          {rules.length === 0 && (
            <p className="text-rose-600 text-sm font-medium mt-2">
              Please define at least one compliance rule before uploading.
            </p>
          )}
        </div>
      </div>

      {queue.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-900">Processing Queue</h3>
            <button 
              onClick={onViewResults}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All Results
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {queue.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    item.status === 'completed' ? 'bg-emerald-500' :
                    item.status === 'processing' ? 'bg-amber-500 animate-pulse' :
                    item.status === 'error' ? 'bg-rose-500' : 'bg-slate-300'
                  }`} />
                  <div>
                    <p className="text-sm font-medium text-slate-900 truncate max-w-xs">{item.fileName}</p>
                    <p className="text-xs text-slate-500 capitalize">{item.status}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {item.status === 'processing' && (
                    <div className="flex items-center gap-2 text-amber-600 text-xs font-semibold">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Auditing...
                    </div>
                  )}
                  {item.status === 'completed' && (
                    <span className="text-emerald-600 font-bold text-xs">SUCCESS</span>
                  )}
                  {item.status === 'error' && (
                    <span className="text-rose-600 font-bold text-xs">FAILED</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CallProcessor;
