import React, { useRef, useState, Suspense, lazy } from 'react';
import { SimulationResult, PatientData, Gender, ActivityLevel } from '../types';
import { Activity, Flame, TrendingDown, Scale, Printer, FileText, Download, Bold, Italic, List, FilePenLine, Loader2, AlertCircle, HeartPulse, Stethoscope, Apple, Ban, Check, Carrot, Dumbbell } from 'lucide-react';

// Lazy load the chart component to improve initial render performance 
// and isolate heavy charting logic.
const ProjectedWeightChart = lazy(() => import('./ProjectedWeightChart'));

interface ResultsDashboardProps {
  results: SimulationResult;
  data: PatientData;
  isDarkMode?: boolean;
}

// Definição das estratégias alimentares por comorbidade
const NUTRITIONAL_STRATEGIES: Record<string, {
  label: string;
  focus: string[];
  avoid: string[];
  micronutrients: string;
}> = {
  'dm1': {
    label: 'Diabetes Tipo 1',
    focus: ['Carboidratos complexos (baixo IG)', 'Fibras solúveis (Aveia, Psyllium)', 'Proteínas magras em todas as refeições', 'Vegetais crus (antes do prato principal)'],
    avoid: ['Açúcares simples e refinados', 'Sucos de fruta coados/concentrados', 'Longos períodos de jejum sem ajuste de insulina', 'Bebidas adoçadas'],
    micronutrients: 'Foco em Cromo e Magnésio.'
  },
  'dm2': {
    label: 'Diabetes Tipo 2 / Resistência à Insulina',
    focus: ['Grãos integrais e leguminosas', 'Gorduras boas (Azeite, Abacate)', 'Frutas com casca/bagaço', 'Canela e Cúrcuma (anti-inflamatórios)'],
    avoid: ['Farinha branca e massas refinadas', 'Doces concentrados', 'Excesso de frutas isoladas (sem fibra/prot)', 'Álcool em excesso'],
    micronutrients: 'Atenção ao Zinco e Vitamina D.'
  },
  'has': {
    label: 'Hipertensão Arterial (DASH)',
    focus: ['Frutas ricas em potássio (Banana, Melão)', 'Vegetais verde-escuros (Espinafre, Couve)', 'Laticínios magros (Cálcio)', 'Oleaginosas sem sal'],
    avoid: ['Embutidos e processados (Sódio oculto)', 'Temperos prontos em cubo/pó', 'Conservas e enlatados', 'Queijos amarelos muito salgados'],
    micronutrients: 'Foco em Potássio, Magnésio e Cálcio.'
  },
  'sop': {
    label: 'SOP (Ovário Policístico)',
    focus: ['Crucíferas (Brócolis, Couve-flor)', 'Sementes (Linhaça, Chia, Girassol)', 'Frutas vermelhas (Antioxidantes)', 'Peixes ricos em ômega-3'],
    avoid: ['Laticínios integrais (se houver acne)', 'Açúcar e xaropes', 'Gorduras trans/hidrogenadas', 'Carboidratos de alto índice glicêmico'],
    micronutrients: 'Foco em Inositol, Vitamina D e Ômega-3.'
  },
  'hypo': {
    label: 'Hipotireoidismo',
    focus: ['Castanha do Pará (Selênio)', 'Peixes e algas (Iodo)', 'Ovos e carnes (Tirosina)', 'Fibras (para motilidade intestinal)'],
    avoid: ['Soja em excesso (perto da medicação)', 'Crucíferas cruas em excesso (bociogênicos)', 'Glúten (avaliar sensibilidade)', 'Alimentos ultraprocessados'],
    micronutrients: 'Foco em Selênio, Iodo e Ferro.'
  },
  'dlp': {
    label: 'Dislipidemia (Colesterol/Triglicerídeos)',
    focus: ['Aveia e farelos (Beta-glucana)', 'Azeite de oliva extravirgem', 'Peixes gordos (Sardinha, Salmão)', 'Abacate e Nozes'],
    avoid: ['Gordura visível das carnes', 'Frituras em imersão', 'Margarinas e gordura vegetal', 'Excesso de carboidratos simples (para Triglicerídeos)'],
    micronutrients: 'Foco em Fitoesteróis e Niacina.'
  }
};

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results, data, isDarkMode = false }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  // Simple command execution for rich text
  const execCommand = (command: string) => {
    document.execCommand(command, false, '');
    editorRef.current?.focus();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    const element = contentRef.current;
    
    if (!element) {
      console.error("Elemento de conteúdo não encontrado para exportação.");
      return;
    }
    
    // Temporarily force light mode for PDF generation if in dark mode
    // This saves ink and looks more professional on printed PDFs
    const wasDark = document.documentElement.classList.contains('dark');
    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }

    const opt = {
      margin: [10, 10, 10, 10], // top, left, bottom, right
      filename: `Relatorio_NutriSim_${data.patientName.replace(/\s+/g, '_') || 'Paciente'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // @ts-ignore
    if (window.html2pdf) {
      // @ts-ignore
      window.html2pdf().set(opt).from(element).save().then(() => {
        // Restore dark mode if it was active
        if (wasDark) {
           document.documentElement.classList.add('dark');
        }
      }).catch((err: any) => {
        console.error("Erro ao gerar PDF:", err);
        if (wasDark) {
          document.documentElement.classList.add('dark');
        }
      });
    } else {
      alert('A biblioteca de PDF ainda está carregando. Por favor, tente novamente em alguns segundos.');
      if (wasDark) {
        document.documentElement.classList.add('dark');
     }
    }
  };

  const getComorbidityLabels = () => {
    const labels: string[] = [];
    if (data.comorbidities.includes('dm1')) labels.push('Diabetes T1');
    if (data.comorbidities.includes('dm2')) labels.push('Diabetes T2');
    if (data.comorbidities.includes('has')) labels.push('Hipertensão');
    if (data.comorbidities.includes('sop')) labels.push('SOP');
    if (data.comorbidities.includes('hypo')) labels.push('Hipotireoidismo');
    if (data.comorbidities.includes('dlp')) labels.push('Dislipidemia');
    return labels;
  };

  const getClinicalAdvice = () => {
    const advice = [];
    
    if (data.comorbidities.includes('dm1') || data.comorbidities.includes('dm2')) {
      advice.push({
        title: 'Manejo do Diabetes',
        text: 'Priorizar carboidratos de baixo índice glicêmico e fibras. Atenção ao fracionamento das refeições para evitar picos glicêmicos. Se em uso de insulina/hipoglicemiantes, monitorar risco de hipoglicemia com o déficit calórico.'
      });
    }
    
    if (data.comorbidities.includes('has')) {
      advice.push({
        title: 'Controle Hipertensivo',
        text: 'Adoção da estratégia DASH recomendada. Atenção ao consumo de sódio (alimentos ultraprocessados) e estimulo ao consumo de alimentos ricos em potássio e magnésio.'
      });
    }

    if (data.comorbidities.includes('sop')) {
      advice.push({
        title: 'SOP & Resistência à Insulina',
        text: 'A perda de peso de 5-10% já melhora significativamente a ovulação e resistência insulínica. Estratégias Low Carb moderadas tendem a ter boa adesão e resultado metabólico.'
      });
    }

    if (data.comorbidities.includes('hypo')) {
      advice.push({
        title: 'Hipotireoidismo',
        text: 'Certifique-se que o TSH está controlado medicamentosa. A taxa metabólica pode ser ligeiramente inferior à calculada; monitore a evolução e ajuste o déficit se necessário.'
      });
    }

    if (data.comorbidities.includes('dlp')) {
      advice.push({
        title: 'Dislipidemia',
        text: 'Foco na qualidade lipídica: aumentar mono/poliinsaturados (azeite, castanhas, abacate) e reduzir saturados. Aumentar consumo de fibras solúveis (aveia, frutas).'
      });
    }

    if (advice.length === 0) {
      advice.push({
        title: 'Paciente Sem Comorbidades Relatadas',
        text: 'Foco na reeducação alimentar e manutenção da massa magra durante o processo de emagrecimento.'
      });
    }

    return advice;
  };

  const getExerciseRecommendations = () => {
    let title = "";
    let suggestions: string[] = [];

    switch (data.activityLevel) {
      case ActivityLevel.Sedentary:
        title = "Iniciante / Sedentário";
        suggestions = [
          "Comece com caminhadas diárias de 20-30 minutos.",
          "Priorize o aumento do NEAT (movimentação não programada): use escadas, caminhe ao falar no telefone.",
          "Meta inicial: Sair da inércia e criar o hábito, sem se preocupar com intensidade alta agora."
        ];
        break;
      case ActivityLevel.LightlyActive:
        title = "Levemente Ativo";
        suggestions = [
          "Tente manter uma frequência de 3x na semana de exercícios estruturados.",
          "Intercale dias de caminhada/cardio com exercícios de força leves (funcional, elásticos).",
          "Foco: Consistência é mais importante que intensidade neste estágio."
        ];
        break;
      case ActivityLevel.ModeratelyActive:
        title = "Moderadamente Ativo";
        suggestions = [
          "Ideal: 3 a 5 dias de treino por semana.",
          "Priorize a Musculação/Treino de Força para preservar massa magra durante o déficit calórico.",
          "Adicione cardio moderado (20-30min) após o treino ou em horários separados."
        ];
        break;
      case ActivityLevel.VeryActive:
      case ActivityLevel.ExtraActive:
        title = "Atleta / Muito Ativo";
        suggestions = [
          "Atenção redobrada à ingestão proteica para recuperação muscular.",
          "Monitore sinais de fadiga excessiva, pois o déficit calórico pode impactar a performance.",
          "Periodização de carboidratos ao redor do treino (pré e pós) é essencial para manter a intensidade."
        ];
        break;
      default:
        title = "Geral";
        suggestions = ["Mantenha-se ativo conforme sua tolerância."];
    }
    return { title, suggestions };
  };

  const exerciseRecs = getExerciseRecommendations();
  const currentDate = new Date().toLocaleDateString('pt-BR');
  const activeComorbidities = getComorbidityLabels();

  return (
    <div className="space-y-6 animate-fade-in" ref={contentRef}>
      
      {/* Header Actions & Print Title */}
      <div className="flex flex-col gap-4">
        {/* Header Summary - Visible in UI and PDF */}
        <div className="mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Relatório de Projeção de Perda de Peso</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Gerado via NutriSim</p>
            </div>
            <div className="text-right text-sm text-slate-600 dark:text-slate-400">
              <p>Data: {currentDate}</p>
            </div>
          </div>
          <div className="mt-4 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 grid grid-cols-4 gap-4 text-sm transition-colors">
             <div className="col-span-1">
                <span className="block text-slate-500 dark:text-slate-400 text-xs">Paciente</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200 text-lg">{data.patientName || 'Paciente'}</span>
                <div className="text-xs text-slate-500">{data.gender === Gender.Male ? 'Masculino' : 'Feminino'}, {data.age} anos</div>
             </div>
             <div>
                <span className="block text-slate-500 dark:text-slate-400 text-xs">Medidas Atuais</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200">{data.weight} kg / {data.height} cm</span>
                <div className="text-xs text-slate-500">IMC: {(data.weight / ((data.height/100) * (data.height/100))).toFixed(1)}</div>
             </div>
             <div>
                <span className="block text-slate-500 dark:text-slate-400 text-xs">Dieta / Estratégia</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200">{data.dietCalories} kcal</span>
             </div>
             <div>
                <span className="block text-slate-500 dark:text-slate-400 text-xs">Condições Clínicas</span>
                <span className={`font-semibold ${activeComorbidities.length > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-200'}`}>
                  {activeComorbidities.length > 0 ? activeComorbidities.join(', ') : 'Nenhuma'}
                </span>
             </div>
          </div>
        </div>

        {/* Screen Actions - Hidden in PDF/Print */}
        <div className="flex justify-between items-center no-print" data-html2canvas-ignore>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Resultados da Simulação</h2>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Printer size={16} />
              Imprimir
            </button>
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 dark:bg-teal-600 dark:hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Download size={16} />
              Baixar PDF
            </button>
          </div>
        </div>
      </div>
      
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center print-break-inside-avoid transition-colors">
          <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-full mb-2 no-print" data-html2canvas-ignore>
            <Flame className="text-blue-500 dark:text-blue-400" size={24} />
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">TMB (Basal)</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{results.bmr} <span className="text-xs font-normal text-slate-400">kcal</span></div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center print-break-inside-avoid transition-colors">
          <div className="bg-orange-50 dark:bg-orange-900/30 p-2 rounded-full mb-2 no-print" data-html2canvas-ignore>
            <Activity className="text-orange-500 dark:text-orange-400" size={24} />
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">GET (Total)</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{results.tdee} <span className="text-xs font-normal text-slate-400">kcal</span></div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center print-break-inside-avoid transition-colors">
           <div className="bg-red-50 dark:bg-red-900/30 p-2 rounded-full mb-2 no-print" data-html2canvas-ignore>
            <TrendingDown className="text-red-500 dark:text-red-400" size={24} />
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">Déficit Diário</div>
          <div className={`text-2xl font-bold ${results.dailyDeficit > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
            {results.dailyDeficit > 0 ? `-${results.dailyDeficit}` : `+${Math.abs(results.dailyDeficit)}`} <span className="text-xs font-normal text-slate-400">kcal</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center print-break-inside-avoid transition-colors">
          <div className="bg-teal-50 dark:bg-teal-900/30 p-2 rounded-full mb-2 no-print" data-html2canvas-ignore>
            <Scale className="text-teal-500 dark:text-teal-400" size={24} />
          </div>
          <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">Est. Perda Semanal</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{results.weeklyLossRate > 0 ? '-' : '+'}{Math.abs(results.weeklyLossRate)} <span className="text-xs font-normal text-slate-400">kg</span></div>
        </div>
      </div>

      {/* Clinical Alerts - Logic Section */}
      {data.comorbidities.length > 0 && (
        <div className="grid grid-cols-1 gap-6 print-break-inside-avoid">
          {/* Card: Conduta Clínica Geral */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border-l-4 border-l-teal-500 border-y border-r border-slate-200 dark:border-slate-800 p-6 transition-colors">
             <div className="flex items-center gap-2 mb-4">
               <HeartPulse className="text-teal-600 dark:text-teal-400" size={24} />
               <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Conduta Clínica & Terapêutica</h3>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {getClinicalAdvice().map((item, idx) => (
                 <div key={idx} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
                   <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-2">
                     <AlertCircle size={14} className="text-teal-500" />
                     {item.title}
                   </h4>
                   <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                     {item.text}
                   </p>
                 </div>
               ))}
             </div>
          </div>

          {/* Card: Guia Alimentar Específico */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 transition-colors">
            <div className="flex items-center gap-2 mb-6">
              <Carrot className="text-orange-500 dark:text-orange-400" size={24} />
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Guia Alimentar Personalizado</h3>
            </div>
            
            <div className="space-y-8">
              {data.comorbidities.map((id) => {
                const guide = NUTRITIONAL_STRATEGIES[id];
                if (!guide) return null;

                return (
                  <div key={id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-6 last:pb-0">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg w-fit">
                      <Stethoscope size={16} className="text-slate-400" />
                      {guide.label}
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Positive List */}
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-green-700 dark:text-green-400 font-semibold text-sm uppercase tracking-wide">
                          <Apple size={16} /> Priorizar / Incluir
                        </div>
                        <ul className="space-y-2">
                          {guide.focus.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <Check size={14} className="mt-0.5 text-green-500 shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Negative List */}
                      <div>
                        <div className="flex items-center gap-2 mb-3 text-red-700 dark:text-red-400 font-semibold text-sm uppercase tracking-wide">
                          <Ban size={16} /> Evitar / Moderar
                        </div>
                        <ul className="space-y-2">
                          {guide.avoid.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 italic">
                      <span className="font-semibold">Micro-nutrientes chave:</span> {guide.micronutrients}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Exercise Recommendations Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 transition-colors print-break-inside-avoid">
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell className="text-blue-500 dark:text-blue-400" size={24} />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Recomendações de Atividade Física</h3>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
          O exercício físico não apenas aumenta o gasto calórico (acelerando o emagrecimento), mas é fundamental para <strong>preservar a massa magra</strong> durante o déficit energético. Músculos metabolicamente ativos melhoram a sensibilidade à insulina e evitam a redução drástica da taxa metabólica basal.
        </p>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-900/30">
          <h4 className="font-bold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2 text-sm">
            <span className="bg-white dark:bg-blue-900/50 px-2 py-1 rounded border border-blue-200 dark:border-blue-800">
              Nível Atual: {exerciseRecs.title}
            </span>
          </h4>
          <ul className="space-y-3">
            {exerciseRecs.suggestions.map((suggestion, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 print-break-inside-avoid transition-colors">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
          <FileText className="text-slate-400 no-print" size={20} />
          Projeção de Peso (12 Semanas)
        </h3>
        <div className="h-64 w-full">
          <Suspense fallback={
            <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
              <Loader2 className="animate-spin mb-2" size={24} />
              <span className="text-sm">Carregando gráfico...</span>
            </div>
          }>
            <ProjectedWeightChart data={results.projections} isDarkMode={isDarkMode} />
          </Suspense>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden print-break-inside-avoid transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Tabela de Evolução</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
              <tr>
                <th className="px-6 py-3">Período</th>
                <th className="px-6 py-3">Peso Projetado</th>
                <th className="px-6 py-3">Diferença Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.projections.map((row) => (
                <tr key={row.week} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300">
                    {row.week === 0 ? 'Início' : `Semana ${row.week}`}
                  </td>
                  <td className="px-6 py-3 text-slate-600 dark:text-slate-400">
                    {row.weight} kg
                  </td>
                  <td className={`px-6 py-3 font-medium ${row.weightLoss > 0 ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>
                    {row.weightLoss === 0 ? '-' : `-${row.weightLoss} kg`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rich Text Notes Section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden print-break-inside-avoid transition-colors">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FilePenLine size={20} className="text-teal-600 dark:text-teal-500" />
            Anotações Clínicas & Orientações
          </h3>
          {/* Toolbar - Hidden in Print/PDF */}
          <div className="flex gap-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-1 no-print" data-html2canvas-ignore>
            <button 
              onClick={() => execCommand('bold')}
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition-colors"
              title="Negrito"
            >
              <Bold size={16} />
            </button>
            <button 
              onClick={() => execCommand('italic')}
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition-colors"
              title="Itálico"
            >
              <Italic size={16} />
            </button>
            <button 
              onClick={() => execCommand('insertUnorderedList')}
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition-colors"
              title="Lista"
            >
              <List size={16} />
            </button>
          </div>
        </div>
        
        <div 
          className={`p-6 min-h-[150px] outline-none transition-colors ${isEditorFocused ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/30 dark:bg-slate-950/30'}`}
          onClick={() => editorRef.current?.focus()}
        >
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onFocus={() => setIsEditorFocused(true)}
            onBlur={() => setIsEditorFocused(false)}
            className="prose prose-slate dark:prose-invert prose-sm max-w-none focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 dark:empty:before:text-slate-600"
            data-placeholder="Digite aqui orientações nutricionais, metas comportamentais ou observações sobre a consulta..."
          />
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 px-6 py-2 text-xs text-yellow-700 dark:text-yellow-400 border-t border-yellow-100 dark:border-yellow-900/30 no-print" data-html2canvas-ignore>
          Dica: As anotações acima serão incluídas automaticamente no PDF.
        </div>
      </div>
      
      {/* Print Footer */}
      <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
         <p>NutriSim - Ferramenta de Apoio Nutricional. Os resultados são estimativas baseadas em equações preditivas e podem variar.</p>
      </div>

    </div>
  );
};

export default ResultsDashboard;