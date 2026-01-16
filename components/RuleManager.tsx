
import React, { useState } from 'react';
import { Rule } from '../types';

interface RuleManagerProps {
  rules: Rule[];
  onUpdateRules: (rules: Rule[]) => void;
}

const RuleManager: React.FC<RuleManagerProps> = ({ rules, onUpdateRules }) => {
  const [newRule, setNewRule] = useState('');

  const addRule = () => {
    if (newRule.trim()) {
      onUpdateRules([...rules, { id: Date.now().toString(), text: newRule.trim() }]);
      setNewRule('');
    }
  };

  const removeRule = (id: string) => {
    onUpdateRules(rules.filter(r => r.id !== id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const newLines = content.split('\n').filter(line => line.trim().length > 0);
        const importedRules = newLines.map((line, idx) => ({
          id: `imported-${Date.now()}-${idx}`,
          text: line.trim()
        }));
        onUpdateRules([...rules, ...importedRules]);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Compliance Rules</h2>
          <p className="text-slate-500">Define the questions AI should answer when analyzing calls.</p>
        </div>
        <div className="relative">
          <input
            type="file"
            id="rule-upload"
            accept=".txt"
            className="hidden"
            onChange={handleFileUpload}
          />
          <label
            htmlFor="rule-upload"
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer transition-colors font-medium text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Import .txt
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="e.g., Did the agent offer a refund or credit?"
              className="flex-grow px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              onKeyPress={(e) => e.key === 'Enter' && addRule()}
            />
            <button
              onClick={addRule}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              Add Rule
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {rules.length > 0 ? (
            rules.map((rule, index) => (
              <div key={rule.id} className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-slate-400 font-mono text-sm">{index + 1}.</span>
                  <span className="text-slate-700 font-medium">{rule.text}</span>
                </div>
                <button
                  onClick={() => removeRule(rule.id)}
                  className="text-slate-400 hover:text-rose-600 p-2 rounded-md transition-colors"
                  title="Remove Rule"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-slate-500 font-medium">No rules defined yet.</p>
              <p className="text-slate-400 text-sm">Add your first compliance question above.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg flex gap-3">
        <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm text-blue-700">
          <strong>Tip:</strong> Rules should be phrased as Yes/No questions. For example: "Did the agent state the call may be recorded for quality purposes?"
        </p>
      </div>
    </div>
  );
};

export default RuleManager;
