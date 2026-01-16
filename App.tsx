
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import RuleManager from './components/RuleManager';
import CallProcessor from './components/CallProcessor';
import ResultViewer from './components/ResultViewer';
import { Rule, CallRecord, TabType } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [rules, setRules] = useState<Rule[]>([
    { id: '1', text: 'Did the agent greet the customer professionally?' },
    { id: '2', text: 'Did the agent state their name and company?' },
    { id: '3', text: 'Was the customer\'s issue resolved effectively?' },
    { id: '4', text: 'Did the agent ask if there was anything else they could help with?' }
  ]);
  const [callRecords, setCallRecords] = useState<CallRecord[]>([]);

  // Persistent storage simulation (optional)
  useEffect(() => {
    const savedRules = localStorage.getItem('compliance_rules');
    if (savedRules) setRules(JSON.parse(savedRules));
  }, []);

  const saveRules = (newRules: Rule[]) => {
    setRules(newRules);
    localStorage.setItem('compliance_rules', JSON.stringify(newRules));
  };

  const handleProcessCall = (record: CallRecord) => {
    setCallRecords(prev => {
      const exists = prev.find(r => r.id === record.id);
      if (exists) {
        return prev.map(r => r.id === record.id ? record : r);
      }
      return [...prev, record];
    });
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear all processing history?")) {
      setCallRecords([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {activeTab === 'dashboard' && (
          <Dashboard 
            records={callRecords} 
            rulesCount={rules.length} 
            onNavigate={setActiveTab} 
          />
        )}
        
        {activeTab === 'rules' && (
          <RuleManager rules={rules} onUpdateRules={saveRules} />
        )}
        
        {activeTab === 'upload' && (
          <CallProcessor 
            rules={rules} 
            onCallProcessed={handleProcessCall} 
            onViewResults={() => setActiveTab('results')}
          />
        )}
        
        {activeTab === 'results' && (
          <ResultViewer 
            records={callRecords} 
            onClearHistory={clearHistory}
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;
