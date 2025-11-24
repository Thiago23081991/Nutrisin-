import React, { useState } from 'react';
import { PatientData, Gender, ActivityLevel } from '../types';
import { Calculator, ChevronRight } from 'lucide-react';

interface InputFormProps {
  onCalculate: (data: PatientData) => void;
}

const InputForm: React.FC<InputFormProps> = ({ onCalculate }) => {
  const [formData, setFormData] = useState<PatientData>({
    gender: Gender.Female,
    age: 30,
    weight: 70,
    height: 165,
    activityLevel: ActivityLevel.Sedentary,
    dietCalories: 1500,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'gender' ? value : Number(value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate(formData);
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="flex items-center gap-2 mb-6 text-teal-700 dark:text-teal-500">
        <Calculator size={24} />
        <h2 className="text-xl font-semibold">Dados do Paciente</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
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

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label htmlFor="dietCalories" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">Dieta Prescrita (kcal/dia)</label>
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
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pl-10 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-colors"
            />
            <span className="absolute left-3 top-2 text-slate-400">🔥</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
             Insira o total calórico do plano alimentar planejado.
          </p>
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