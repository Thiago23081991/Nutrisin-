

import React, { useState, useEffect, useCallback } from 'react';
import { PatientData, Gender, ActivityLevel } from '../types';
import { Calculator, ChevronRight, Utensils, Zap, Activity, AlertTriangle, CheckCircle2, User } from 'lucide-react';

interface InputFormProps {
  onCalculate: (data: PatientData) => void;
}

// Definição das estratégias de dieta
type DietStrategy = 'custom' | 'maintenance' | 'light' | 'moderate' | 'aggressive' | 'extreme';

const COMORBIDITY_OPTIONS = [
  { id: 'dm1', label: 'Diabetes Tipo 1' },
  { id: 'dm2', label: 'Diabetes Tipo 2' },
  { id: 'has', label: 'Hipertensão Arterial' },
  { id: 'sop', label: 'SOP (Ovário Policístico)' },
  { id: 'hypo', label: 'Hipotireoidismo' },
  { id: 'dlp', label: 'Dislipidemia (Colesterol)' },
];

const InputForm: React.FC<InputFormProps> = ({ onCalculate }) => {
  const [formData, setFormData] = useState<PatientData>({
    patientName: '',
    gender: Gender.Female,
    age: 30,
    weight: 70,
    height: 165,
    activityLevel: ActivityLevel.Sedentary,
    dietCalories: 1500,
    comorbidities: [],
  });

  const [strategy, setStrategy] = useState<DietStrategy>('custom');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: name === 'gender' ? value : (name === 'patientName' ? value : Number(value))
      };
      return newData;
    });

    // Se o usuário mexer manualmente nas calorias, muda a estratégia para custom
    if (name === 'dietCalories') {
      setStrategy('custom');
    }
  };

  const toggleComorbidity = (id: string) => {
    setFormData(prev => {
      const exists = prev.comorbidities.includes(id);
      if (exists) {
        return { ...prev, comorbidities: prev.comorbidities.filter(c => c !== id) };
      } else {
        return { ...prev, comorbidities: [...prev.comorbidities, id] };
      }
    });
  };

  // Função auxiliar para calcular TDEE (GET) em tempo real para sugestão
  const calculateEstimatedTDEE = useCallback(() => {
    const { gender, weight, height, age, activityLevel } = formData;
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    if (gender === Gender.Male) bmr += 5;
    else bmr -= 161;
    return bmr * activityLevel;
  }, [formData]);

  // Atualiza as calorias quando a estratégia ou os dados mudam
  useEffect(() => {
    if (strategy === 'custom') return;

    const tdee = calculateEstimatedTDEE();
    let suggestedCalories = 0;

    switch (strategy) {
      case 'maintenance':
        suggestedCalories = tdee;
        break;
      case 'light':
        suggestedCalories = tdee - 300; // Déficit leve
        break;
      case 'moderate':
        suggestedCalories = tdee - 500; // Padrão ouro
        break;
      case 'aggressive':
        suggestedCalories = tdee - 750; // Perda rápida
        break;
      case 'extreme':
        suggestedCalories = tdee - 1000; // VLCD (Monitorar)
        break;
    }

    // Trava de segurança mínima (ex: nunca sugerir abaixo de 1000kcal automaticamente)
    setFormData(prev => ({
      ...prev,
      dietCalories: Math.max(1000, Math.round(suggestedCalories))
    }));

  }, [strategy, formData.weight, formData.height, formData.age, formData.gender, formData.activityLevel, calculateEstimatedTDEE]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate(formData);
  };

  const getStrategyColor = (s: DietStrategy) => {
    switch(s) {
      case 'maintenance': return 'text-blue-600 dark:text-blue-400';
      case 'light': return 'text-teal-600 dark:text-teal-400';
      case 'moderate': return 'text-green-600 dark:text-green-400';
      case 'aggressive': return 'text-orange-600 dark:text-orange-400';
      case 'extreme': return 'text-red-600 dark:text-red-400';
      default: return 'text-slate-600 dark:text-slate-400';
    }
  };

  // Verifica riscos clínicos baseados nas comorbidades e estratégia
  const getClinicalWarning = () => {
    const hasDiabetes = formData.comorbidities.includes('dm1') || formData.comorbidities.includes('dm2');
    const isAggressive = strategy === 'aggressive' || strategy === 'extreme';
    
    if (hasDiabetes && isAggressive) {
      return {
        type: 'danger',
        message: 'Cuidado: Déficits agressivos em diabéticos aumentam risco de hipoglicemia severa. Requer ajuste medicamentoso.'
      };
    }

    if (formData.comorbidities.includes('hypo') && isAggressive) {
      return {
        type: 'warning',
        message: 'Nota: Hipotireoidismo pode reduzir a TMB real. A perda de peso pode ser mais lenta que o estimado.'
      };
    }

    return null;
  };

  const warning = getClinicalWarning();

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="flex items-center gap-2 mb-6 text-teal-700 dark:text-teal-500">
        <Calculator size={24} />
        <h2 className="text-xl font-semibold">Dados Clínicos</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Patient Name */}
        <div>
          <label htmlFor="patientName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome do Paciente</label>
          <div className="relative">
            <input
              type="text"
              id="patientName"
              name="patientName"
              placeholder="Ex: João da Silva"
              required
              value={formData.patientName}
              onChange={handleChange}
              className="w-full px-3 py-2 pl-10 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
            <User size={18} className="absolute left-3 top-2.5 text-slate-400" />
          </div>
        </div>

        {/* Gender Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Sexo Biológico</label>
          <div className="grid grid-cols-2 gap-4">
            <label className={`cursor-pointer border rounded-lg p-3 text-center transition-all ${
              formData.gender === Gender.Male 
                ? 'bg-teal-50 border-teal-500 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 dark:border-teal-500 font-medium' 
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}>
              <input 
                type="radio" 
                name="gender" 
                value={Gender.Male} 
                checked={formData.gender === Gender.Male} 
                onChange={handleChange} 
                className="hidden" 
              />
              Masculino
            </label>
            <label className={`cursor-pointer border rounded-lg p-3 text-center transition-all ${
              formData.gender === Gender.Female 
                ? 'bg-teal-50 border-teal-500 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 dark:border-teal-500 font-medium' 
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}>
              <input 
                type="radio" 
                name="gender" 
                value={Gender.Female} 
                checked={formData.gender === Gender.Female} 
                onChange={handleChange} 
                className="hidden" 
              />
              Feminino
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Idade (anos)</label>
            <input
              type="number"
              id="age"
              name="age"
              min="10"
              max="100"
              required
              value={formData.age}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>
          <div>
            <label htmlFor="height" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Altura (cm)</label>
            <input
              type="number"
              id="height"
              name="height"
              min="50"
              max="250"
              required
              value={formData.height}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label htmlFor="weight" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Peso Atual (kg)</label>
          <input
            type="number"
            id="weight"
            name="weight"
            min="30"
            max="300"
            step="0.1"
            required
            value={formData.weight}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
          />
        </div>

        <div>
          <label htmlFor="activityLevel" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nível de Atividade</label>
          <select
            id="activityLevel"
            name="activityLevel"
            value={formData.activityLevel}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
          >
            <option value={ActivityLevel.Sedentary}>Sedentário (Pouco ou nenhum exercício)</option>
            <option value={ActivityLevel.LightlyActive}>Levemente Ativo (1-3 dias/semana)</option>
            <option value={ActivityLevel.ModeratelyActive}>Moderadamente Ativo (3-5 dias/semana)</option>
            <option value={ActivityLevel.VeryActive}>Muito Ativo (6-7 dias/semana)</option>
            <option value={ActivityLevel.ExtraActive}>Extremamente Ativo (Trabalho físico pesado)</option>
          </select>
        </div>

        {/* Comorbidities Section */}
        <div className="pt-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
            <Activity size={16} />
            Comorbidades / Condições
          </label>
          <div className="grid grid-cols-2 gap-2">
            {COMORBIDITY_OPTIONS.map((option) => (
              <label 
                key={option.id}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-all ${
                  formData.comorbidities.includes(option.id)
                    ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                  formData.comorbidities.includes(option.id) 
                    ? 'bg-teal-500 border-teal-500 text-white' 
                    : 'border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-600'
                }`}>
                  {formData.comorbidities.includes(option.id) && <CheckCircle2 size={10} />}
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={formData.comorbidities.includes(option.id)}
                  onChange={() => toggleComorbidity(option.id)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
             <Utensils size={18} className="text-slate-500 dark:text-slate-400" />
             <h3 className="font-medium text-slate-800 dark:text-slate-200">Prescrição Dietética</h3>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Estratégia / Objetivo</label>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as DietStrategy)}
              className={`w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-800 transition-colors text-sm font-medium ${getStrategyColor(strategy)}`}
            >
              <option value="custom">Personalizado (Manual)</option>
              <option value="maintenance">Manutenção (Manter Peso)</option>
              <option value="light">Déficit Leve (-300 kcal)</option>
              <option value="moderate">Déficit Moderado (-500 kcal)</option>
              <option value="aggressive">Déficit Agressivo (-750 kcal)</option>
              <option value="extreme">Déficit Extremo (-1000 kcal)</option>
            </select>
            
            {/* Clinical Warning Alert */}
            {warning && (
              <div className={`mt-2 p-3 rounded-lg flex gap-2 text-xs leading-relaxed ${
                warning.type === 'danger' 
                  ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300' 
                  : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300'
              }`}>
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <span>{warning.message}</span>
              </div>
            )}
          </div>

          <label htmlFor="dietCalories" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
             Calorias da Dieta (kcal/dia)
          </label>
          <div className="relative">
             <input
              type="number"
              id="dietCalories"
              name="dietCalories"
              min="500"
              max="10000"
              required
              value={formData.dietCalories}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pl-10 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors font-mono font-medium text-lg"
            />
            <span className="absolute left-3 top-2.5 text-slate-400">
               <Zap size={16} />
            </span>
          </div>
          
          {strategy !== 'custom' && (
             <p className="text-xs text-teal-600 dark:text-teal-400 mt-2 bg-teal-50 dark:bg-teal-900/20 p-2 rounded border border-teal-100 dark:border-teal-900/30">
               ✨ Valor calculado automaticamente baseado no GET estimado ({Math.round(calculateEstimatedTDEE())} kcal).
             </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 mt-4 shadow-lg shadow-teal-700/20"
        >
          Simular Resultados
          <ChevronRight size={18} />
        </button>
      </form>
    </div>
  );
};

export default InputForm;