
import React, { useState } from 'react';
import { CallRecord, AnalysisResult } from '../types';

interface ResultViewerProps {
  records: CallRecord[];
  onClearHistory: () => void;
}

const ResultViewer: React.FC<ResultViewerProps> = ({ records, onClearHistory }) => {
  const [selectedRecord, setSelectedRecord] = useState<CallRecord | null>(null);
  const completed = records.filter(r => r.status === 'completed').reverse();

  const downloadCSV = (record: CallRecord) => {
    if (!record.results) return;

    const headers = ['Question', 'Answer', 'Justification', 'Processed At'];
    const rows = record.results.map(r => [
      `"${r.question}"`,
      `"${r.answer}"`,
      `"${r.justification.replace(/"/g, '""')}"`,
      `"${record.processedAt}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `audit_${record.fileName.split('.')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAllToCSV = () => {
    if (completed.length === 0) return;

    const headers = ['File Name', 'Question', 'Answer', 'Justification', 'Processed At'];
    const rows: string[][] = [];

    completed.forEach(record => {
      record.results?.forEach(r => {
        rows.push([
          `"${record.fileName}"`,
          `"${r.question}"`,
          `"${r.answer}"`,
          `"${r.justification.replace(/"/g, '""')}"`,
          `"${record.processedAt}"`
        ]);
      });
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `all_audits_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Audit History</h2>
          <p className="text-slate-500">View and export analysis results for all processed recordings.</p>
        </div>
        <div className="flex gap-3">
          {completed.length > 0 && (
            <>
              <button 
                onClick={exportAllToCSV}
                className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors font-medium text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export All CSV
              </button>
              <button 
                onClick={onClearHistory}
                className="px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors font-medium text-sm border border-transparent hover:border-rose-100"
              >
                Clear History
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* List of Records */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Processed Calls</span>
            </div>
            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100">
              {completed.length > 0 ? (
                completed.map((record) => (
                  <button
                    key={record.id}
                    onClick={() => setSelectedRecord(record)}
                    className={`w-full text-left p-4 hover:bg-indigo-50 transition-colors flex flex-col gap-1 border-l-4 ${
                      selectedRecord?.id === record.id ? 'bg-indigo-50 border-indigo-600' : 'border-transparent'
                    }`}
                  >
                    <span className="text-sm font-bold text-slate-900 truncate">{record.fileName}</span>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">{new Date(record.processedAt!).toLocaleDateString()}</span>
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${
                        record.results?.every(r => r.answer === 'Yes') ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {record.results?.filter(r => r.answer === 'Yes').length} / {record.results?.length} Pass
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-12 text-center text-slate-400">
                  <p>No audits completed yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Record Detail */}
        <div className="lg:col-span-8">
          {selectedRecord ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
              <div className="p-6 border-b border-slate-200 flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{selectedRecord.fileName}</h3>
                  <p className="text-sm text-slate-500">Processed on {new Date(selectedRecord.processedAt!).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => downloadCSV(selectedRecord)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Download CSV
                </button>
              </div>
              
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/3">Question</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-20">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Justification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedRecord.results?.map((res, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-700">{res.question}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tight ${
                            res.answer === 'Yes' ? 'bg-emerald-100 text-emerald-700' :
                            res.answer === 'No' ? 'bg-rose-100 text-rose-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {res.answer}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 leading-relaxed italic">
                          "{res.justification}"
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 border-dashed flex flex-col items-center justify-center min-h-[500px] text-slate-400">
              <svg className="w-16 h-16 opacity-10 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-lg font-medium">Select a record from the history to view detailed auditing results.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultViewer;
