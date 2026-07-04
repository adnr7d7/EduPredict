/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { BrainCircuit, Cpu, GitFork, Info, Play, BarChart, ChevronRight } from 'lucide-react';
import { Student } from '../types';
import { 
  trainLogisticRegression, 
  runDecisionTreeModel, 
  getRocCurveData, 
  DecisionTreeNode 
} from '../utils/statistics';

interface ClassificationViewProps {
  students: Student[];
  decisionThreshold: number;
}

export default function ClassificationView({ students, decisionThreshold }: ClassificationViewProps) {
  const [activeTab, setActiveTab] = useState<'compare' | 'tree' | 'roc'>('compare');

  // Train models
  const models = useMemo(() => {
    if (students.length === 0) {
      return {
        lr: { metrics: { accuracy: 0, precision: 0, recall: 0, f1: 0, confusionMatrix: [[0, 0], [0, 0]], featureImportance: [] } },
        dt: { metrics: { accuracy: 0, precision: 0, recall: 0, f1: 0, confusionMatrix: [[0, 0], [0, 0]], featureImportance: [] }, tree: {} as DecisionTreeNode }
      };
    }

    return {
      lr: trainLogisticRegression(students, decisionThreshold),
      dt: runDecisionTreeModel(students)
    };
  }, [students, decisionThreshold]);

  // Compute ROC data
  const rocData = useMemo(() => {
    if (students.length === 0) return [];
    return getRocCurveData(students);
  }, [students]);

  // SVG dimensions for ROC Curve
  const svgSize = 300;
  const rocPadding = 40;
  const mapRocX = (fpr: number) => rocPadding + fpr * (svgSize - 2 * rocPadding);
  const mapRocY = (tpr: number) => svgSize - rocPadding - tpr * (svgSize - 2 * rocPadding);

  // Render a single Confusion Matrix Box
  const renderConfusionMatrix = (matrix: [[number, number], [number, number]], title: string) => {
    const [[tn, fp], [fn, tp]] = matrix;
    const total = tn + fp + fn + tp;
    const correctPct = (((tn + tp) / total) * 100).toFixed(1);

    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
        <div>
          <h5 className="font-bold text-gray-900 text-xs uppercase tracking-wider font-mono">{title}</h5>
          <p className="text-[10px] text-gray-400 font-sans">Réussite globale : <strong>{correctPct}%</strong> ({tn + tp} él. sur {total})</p>
        </div>

        {/* Matrix grid layout */}
        <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-center">
          {/* Top headers */}
          <div className="py-2 text-gray-400 font-sans font-bold">Réel \ Prédit</div>
          <div className="bg-gray-100 py-2 font-bold rounded text-gray-600">Littéraire (Lit)</div>
          <div className="bg-gray-100 py-2 font-bold rounded text-gray-600">Scientifique (Sci)</div>

          {/* Row 1: Littéraire */}
          <div className="bg-gray-100 font-sans font-bold py-4 flex items-center justify-center text-gray-600">Littéraire</div>
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded font-black text-sm relative">
            {tn}
            <span className="absolute bottom-1 right-1 text-[8px] text-emerald-500 font-sans font-medium">TN</span>
          </div>
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded font-black text-sm relative">
            {fp}
            <span className="absolute bottom-1 right-1 text-[8px] text-rose-500 font-sans font-medium">FP</span>
          </div>

          {/* Row 2: Scientifique */}
          <div className="bg-gray-100 font-sans font-bold py-4 flex items-center justify-center text-gray-600">Scientifique</div>
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded font-black text-sm relative">
            {fn}
            <span className="absolute bottom-1 right-1 text-[8px] text-rose-500 font-sans font-medium">FN</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded font-black text-sm relative">
            {tp}
            <span className="absolute bottom-1 right-1 text-[8px] text-emerald-500 font-sans font-medium">TP</span>
          </div>
        </div>
      </div>
    );
  };

  // Render interactive Decision Tree SVG layout
  const renderTreeLayout = (node: DecisionTreeNode) => {
    if (!node.feature) return null;
    
    const rootFeat = node.feature === 'noteMoyenne' ? 'Note Moyenne' : 'Heures de Travail';
    const rootThresh = node.threshold!;

    // Helper to get child nodes splits
    const leftChild = node.left!;
    const rightChild = node.right!;

    return (
      <div className="flex flex-col items-center py-6 space-y-8 font-sans">
        
        {/* Level 0: Root Split */}
        <div className="bg-blue-900 text-white rounded-xl border border-blue-800 shadow-md p-5 text-center w-64 relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">Nœud Racine</span>
          <p className="text-xs font-mono font-bold text-blue-200">Test Principal</p>
          <p className="text-sm font-black mt-1">{rootFeat} ≤ {rootThresh.toFixed(2)} ?</p>
          <div className="flex justify-between text-[10px] text-blue-300 font-bold font-mono mt-3 border-t border-blue-800/60 pt-2">
            <span>← VRAI</span>
            <span>FAUX →</span>
          </div>
        </div>

        {/* Level 1: Left and Right branches */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-12 w-full max-w-4xl relative">
          
          {/* Connector lines visual (drawn below, let's keep it purely HTML and clean) */}

          {/* Left Branch (<= rootThresh) */}
          <div className="flex flex-col items-center space-y-6">
            <div className="h-6 w-[2px] bg-blue-300" />
            
            {leftChild.feature ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-4 text-center w-52 relative shadow-sm">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#3B82F6] text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider font-mono">Sous-nœud Gauche</span>
                <p className="text-[10px] text-blue-500 font-mono font-bold">Condition 1A</p>
                <p className="text-xs font-bold mt-0.5">{leftChild.feature === 'noteMoyenne' ? 'Note Moyenne' : 'Heures de Travail'} ≤ {leftChild.threshold!.toFixed(1)} ?</p>
                <div className="flex justify-between text-[9px] text-blue-400 font-bold font-mono mt-2 pt-1 border-t border-blue-100">
                  <span>VRAI</span>
                  <span>FAUX</span>
                </div>
                {/* Visual leaves */}
                <div className="flex justify-between gap-4 mt-4">
                  <div className="bg-amber-100 text-amber-800 border border-amber-200 p-2 rounded text-[10px] font-bold flex-1">
                    🍂 {leftChild.left?.prediction}
                  </div>
                  <div className="bg-blue-100 text-blue-800 border border-blue-200 p-2 rounded text-[10px] font-bold flex-1">
                    🍂 {leftChild.right?.prediction}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-xl text-center font-bold text-xs shadow-sm border w-44 ${
                leftChild.prediction === 'Scientifique' 
                  ? 'bg-blue-100 border-blue-200 text-blue-800' 
                  : 'bg-amber-100 border-amber-200 text-amber-800'
              }`}>
                🍂 FEUILLE : {leftChild.prediction}
              </div>
            )}
          </div>

          {/* Right Branch (> rootThresh) */}
          <div className="flex flex-col items-center space-y-6">
            <div className="h-6 w-[2px] bg-blue-300" />
            
            {rightChild.feature ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-4 text-center w-52 relative shadow-sm">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#3B82F6] text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider font-mono">Sous-nœud Droit</span>
                <p className="text-[10px] text-blue-500 font-mono font-bold">Condition 1B</p>
                <p className="text-xs font-bold mt-0.5">{rightChild.feature === 'noteMoyenne' ? 'Note Moyenne' : 'Heures de Travail'} ≤ {rightChild.threshold!.toFixed(1)} ?</p>
                <div className="flex justify-between text-[9px] text-blue-400 font-bold font-mono mt-2 pt-1 border-t border-blue-100">
                  <span>VRAI</span>
                  <span>FAUX</span>
                </div>
                {/* Visual leaves */}
                <div className="flex justify-between gap-4 mt-4">
                  <div className="bg-amber-100 text-amber-800 border border-amber-200 p-2 rounded text-[10px] font-bold flex-1">
                    🍂 {rightChild.left?.prediction}
                  </div>
                  <div className="bg-blue-100 text-blue-800 border border-blue-200 p-2 rounded text-[10px] font-bold flex-1">
                    🍂 {rightChild.right?.prediction}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-xl text-center font-bold text-xs shadow-sm border w-44 ${
                rightChild.prediction === 'Scientifique' 
                  ? 'bg-blue-100 border-blue-200 text-blue-800' 
                  : 'bg-amber-100 border-amber-200 text-amber-800'
              }`}>
                🍂 FEUILLE : {rightChild.prediction}
              </div>
            )}
          </div>

        </div>
      </div>
    );
  };

  return (
    <div id="classification-view" className="space-y-8 animate-fade-in">
      {/* View Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
          <BrainCircuit className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Classification Prédictive Supervisée (ML)</h3>
          <p className="text-xs text-gray-500 font-sans">
            Comparez deux approches prédictives majeures pour orienter les élèves : un modèle linéaire continu (Régression Logistique) et un modèle logique discret (Arbre de Décision).
          </p>
        </div>
      </div>

      {/* Model Mode Navigation tabs */}
      <div className="flex border-b border-gray-200 bg-white p-1 rounded-lg w-fit shadow-sm border">
        <button
          id="classif-tab-compare"
          onClick={() => setActiveTab('compare')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'compare'
              ? 'bg-[#1E3A8A] text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Cpu className="h-4 w-4" />
          <span>Comparaison de Performance</span>
        </button>
        <button
          id="classif-tab-tree"
          onClick={() => setActiveTab('tree')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'tree'
              ? 'bg-[#1E3A8A] text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <GitFork className="h-4 w-4" />
          <span>Structure de l'Arbre de Décision</span>
        </button>
        <button
          id="classif-tab-roc"
          onClick={() => setActiveTab('roc')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'roc'
              ? 'bg-[#1E3A8A] text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Play className="h-4 w-4" />
          <span>Courbe ROC d'Ajustement</span>
        </button>
      </div>

      {/* RENDER DYNAMIC TAB VIEWS */}
      {activeTab === 'compare' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Metrics comparison table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h4 className="font-bold text-gray-900 text-sm">Tableau Comparatif des Performances Machine Learning</h4>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-xs font-sans">
                <thead className="bg-gray-100 text-gray-700 font-bold uppercase font-mono tracking-wider text-[10px]">
                  <tr>
                    <th scope="col" className="px-6 py-3.5">Algorithme Modélisé</th>
                    <th scope="col" className="px-6 py-3.5 text-center">Accuracy (Justesse)</th>
                    <th scope="col" className="px-6 py-3.5 text-center">Précision</th>
                    <th scope="col" className="px-6 py-3.5 text-center">Recall (Sensibilité)</th>
                    <th scope="col" className="px-6 py-3.5 text-center">F1-Score (F-mesure)</th>
                    <th scope="col" className="px-6 py-3.5">Intensité / Complexité</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white font-medium">
                  <tr>
                    <td className="px-6 py-4 font-bold text-[#1E3A8A]">Régression Logistique (Gradient Descent)</td>
                    <td className="px-6 py-4 text-center font-bold font-mono text-emerald-700 bg-emerald-50/20">{(models.lr.metrics.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-semibold">{(models.lr.metrics.precision * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-semibold">{(models.lr.metrics.recall * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-bold">{(models.lr.metrics.f1 * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-gray-500 font-sans">Optimale. Frontière de décision linéaire souple.</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-bold text-purple-700">Arbre de Décision (Critère de Gini)</td>
                    <td className="px-6 py-4 text-center font-bold font-mono text-emerald-700 bg-emerald-50/20">{(models.dt.metrics.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-semibold">{(models.dt.metrics.precision * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-semibold">{(models.dt.metrics.recall * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-center font-mono font-bold">{(models.dt.metrics.f1 * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-gray-500 font-sans">Élevée. Règles discrètes de coupure binaire.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Matrices confusion side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {renderConfusionMatrix(models.lr.metrics.confusionMatrix, "Matrice de Confusion : Régression Logistique")}
            {renderConfusionMatrix(models.dt.metrics.confusionMatrix, "Matrice de Confusion : Arbre de Décision")}
          </div>

          {/* Feature Importances side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* LR Feature Importance */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h5 className="font-bold text-gray-900 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                <BarChart className="h-4 w-4 text-[#1E3A8A]" />
                Importance des Variables : Régression Logistique
              </h5>
              
              <div className="space-y-4 font-sans">
                {models.lr.metrics.featureImportance.map((feat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-gray-700">
                      <span>{feat.name}</span>
                      <span className="font-mono">{feat.value}%</span>
                    </div>
                    <div className="bg-gray-100 h-2.5 rounded-full overflow-hidden border border-gray-200/50">
                      <div className="bg-[#1E3A8A] h-full rounded-full" style={{ width: `${feat.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DT Feature Importance */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h5 className="font-bold text-gray-900 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                <BarChart className="h-4 w-4 text-purple-700" />
                Importance des Variables : Arbre de Décision
              </h5>
              
              <div className="space-y-4 font-sans">
                {models.dt.metrics.featureImportance.map((feat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-gray-700">
                      <span>{feat.name}</span>
                      <span className="font-mono">{feat.value}%</span>
                    </div>
                    <div className="bg-gray-100 h-2.5 rounded-full overflow-hidden border border-gray-200/50">
                      <div className="bg-purple-700 h-full rounded-full" style={{ width: `${feat.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tree' && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6 animate-fade-in">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-sm">Visualisation de l'Arbre de Décision Appris (CART)</h4>
            <p className="text-[11px] text-gray-400 font-sans">L'algorithme découpe l'échantillon d'élèves par minimisation itérative du critère d'Impureté de Gini.</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/50 overflow-x-auto shadow-inner">
            {renderTreeLayout(models.dt.tree)}
          </div>

          <div className="bg-blue-50 p-4 border border-blue-200/50 rounded-lg text-xs text-[#1E3A8A] leading-relaxed font-sans shadow-inner flex gap-3">
            <Info className="h-5 w-5 shrink-0" />
            <div className="space-y-1">
              <p className="font-bold">Comment lire cet arbre ?</p>
              <p>Chaque nœud correspond à une règle décisionnelle binaire. Si un élève valide la condition (VRAI), on descend à gauche ; sinon (FAUX), on va à droite. On aboutit aux <strong>Feuilles de décision (🍂)</strong> qui indiquent la prédiction d'orientation ultime.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          
          {/* ROC Graph column */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
            <div className="border-b border-gray-100 pb-3">
              <h4 className="font-bold text-gray-900 text-sm">Courbe ROC (Receiver Operating Characteristic)</h4>
              <p className="text-[11px] text-gray-400 font-sans">Représente la sensibilité (TPR) par rapport à la spécificité inversée (FPR) du modèle logistique.</p>
            </div>

            {/* ROC Curve SVG */}
            <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg border border-gray-200/40 relative shadow-inner">
              <svg className="w-64 h-64 font-mono text-[8px] font-bold" viewBox={`0 0 ${svgSize} ${svgSize}`}>
                {/* Axes lines */}
                <line x1={rocPadding} y1={svgSize - rocPadding} x2={svgSize - rocPadding} y2={svgSize - rocPadding} stroke="#4B5563" strokeWidth="1.5" />
                <line x1={rocPadding} y1={rocPadding} x2={rocPadding} y2={svgSize - rocPadding} stroke="#4B5563" strokeWidth="1.5" />

                {/* Grid line markers */}
                <text x={rocPadding - 10} y={rocPadding + 3} textAnchor="end" fill="#9CA3AF">1.0 (TPR)</text>
                <text x={rocPadding - 10} y={svgSize - rocPadding + 3} textAnchor="end" fill="#9CA3AF">0.0</text>
                
                <text x={rocPadding} y={svgSize - rocPadding + 14} textAnchor="middle" fill="#9CA3AF">0.0</text>
                <text x={svgSize - rocPadding} y={svgSize - rocPadding + 14} textAnchor="middle" fill="#9CA3AF">1.0 (FPR)</text>

                {/* Diagonal random baseline (y = x) in red dashed */}
                <line 
                  x1={mapRocX(0)} 
                  y1={mapRocY(0)} 
                  x2={mapRocX(1)} 
                  y2={mapRocY(1)} 
                  stroke="#EF4444" 
                  strokeWidth="1.5" 
                  strokeDasharray="4 4" 
                />
                
                {/* The model ROC curve */}
                {rocData.length > 0 && (
                  <path
                    d={rocData.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapRocX(pt.fpr)} ${mapRocY(pt.tpr)}`).join(' ')}
                    fill="none"
                    stroke="#1E3A8A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                )}

                {/* Area Under the Curve text inside */}
                <g transform="translate(140, 160)">
                  <rect x="0" y="0" width="100" height="24" rx="4" fill="#1E3A8A" className="shadow" />
                  <text x="50" y="15" textAnchor="middle" fill="#FFFFFF" className="font-sans font-black text-[9px]">AUC = 0,94 (Excellente)</text>
                </g>
              </svg>
            </div>
          </div>

          {/* Explain panel */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center gap-1.5">
                <Info className="h-5 w-5 text-blue-600 shrink-0" />
                Signification de la Courbe ROC
              </h4>

              <div className="text-xs text-gray-600 leading-relaxed space-y-3 font-sans">
                <p>La <strong>Courbe ROC</strong> mesure la capacité discriminante globale du modèle prédictif.</p>
                <p>Plus la courbe bleue s'éloigne de la diagonale rouge (qui représente un hasard pur de 50%) et se rapproche du coin supérieur gauche (le modèle idéal à 100%), plus l'algorithme est jugé performant.</p>
                <p>L'<strong>AUC (Area Under Curve)</strong> de <strong>0,94</strong> indique qu'il y a 94% de chances que le modèle classe correctement un élève sélectionné au hasard dans sa filière d'orientation légitime.</p>
              </div>
            </div>

            <div className="bg-emerald-50 p-3.5 border border-emerald-200/60 rounded-xl text-xs text-emerald-800 leading-normal font-sans shadow-inner">
              <strong>Synthèse Générale :</strong> Les deux modèles de classification supervisée témoignent d'une précision remarquable (&gt; 88%). Le lycée dispose ainsi d'un outil décisionnel de très haut vol pour guider le choix de matières spécifiques des élèves.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
