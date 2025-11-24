import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import ResultsDashboard from './components/ResultsDashboard';
import { PatientData, SimulationResult } from './types';
import { calculateMetrics } from './utils/calculations';
import { Stethoscope, Moon, Sun } from 'lucide-react';

const App: React.FC = () => {
  const [results, setResults] = useState<SimulationResult | null>(null);
  const [currentData, setCurrentData] = useState<PatientData | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Check local storage or system preference on initial load
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('nutrisim-theme');
      if (savedMode) {
        return savedMode === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const html = document.documentElement;
    if (isDarkMode) {
      html.classList.add('dark');
      localStorage.setItem('nutrisim-theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('nutrisim-theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const handleCalculate = (data: PatientData) => {
    const calculatedResults = calculateMetrics(data);
    setResults(calculatedResults);
    setCurrentData(data);
    
    // Smooth scroll to results on mobile
    if (window.innerWidth < 768) {
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-12 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 no-print transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-500">
            <div className="bg-teal-100 dark:bg-teal-900/30 p-2 rounded-lg">
              <Stethoscope size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
              NutriSim <span className="font-normal text-slate-500 dark:text-slate-400 hidden sm:inline">| Simulador de Emagrecimento</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-400 font-medium hidden sm:block">
              v1.0.0
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              title={isDarkMode ? "Mudar para modo claro" : "Mudar para modo escuro"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Input Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 no-print">
            <InputForm onCalculate={handleCalculate} />
            
            <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-900/50 text-sm text-blue-800 dark:text-blue-200 transition-colors">
              <p className="font-semibold mb-1">Nota Técnica:</p>
              <p>Os cálculos utilizam a equação de <strong>Mifflin-St Jeor</strong>, considerada a mais precisa para estimativa de TMB em indivíduos saudáveis.</p>
            </div>
          </div>

          {/* Results Column */}
          <div id="results-section" className="lg:col-span-8">
            {results && currentData ? (
              <ResultsDashboard results={results} data={currentData} isDarkMode={isDarkMode} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-slate-400 dark:text-slate-500 transition-colors no-print">
                <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-full mb-4">
                  <Stethoscope size={48} className="opacity-20" />
                </div>
                <h3 className="text-lg font-medium text-slate-600 dark:text-slate-300 mb-2">Aguardando Dados</h3>
                <p className="max-w-md mx-auto">Preencha o formulário ao lado com os dados do paciente e a dieta prescrita para visualizar a projeção de resultados.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;