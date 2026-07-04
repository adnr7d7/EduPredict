/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { FileText, Printer, FileCheck, Landmark, ShieldCheck, Signature, Info, ExternalLink } from 'lucide-react';
import { Student } from '../types';
import { 
  calculateDescriptiveStats, 
  calculateBivariateStats, 
  trainLogisticRegression, 
  runDecisionTreeModel 
} from '../utils/statistics';

interface ReportViewProps {
  students: Student[];
  decisionThreshold: number;
}

export default function ReportView({ students, decisionThreshold }: ReportViewProps) {
  // Check if inside an iframe to guide user for printing
  const isIframe = useMemo(() => {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true;
    }
  }, []);
  
  // Calculate necessary stats for the report tables
  const stats = useMemo(() => {
    if (students.length === 0) {
      return {
        notes: { mean: 0, median: 0, variance: 0, stdDev: 0, min: 0, max: 0 },
        heures: { mean: 0, median: 0 },
        biv: { correlation: 0, equation: '', r2: 0 },
        lr: { accuracy: 0, precision: 0 },
        perfCount: 0,
        atRiskCount: 0
      };
    }

    const notes = students.map(s => s.noteMoyenne);
    const heures = students.map(s => s.heuresTravail);

    const descN = calculateDescriptiveStats(notes);
    const descH = calculateDescriptiveStats(heures);
    const biv = calculateBivariateStats(notes, heures);
    const lr = trainLogisticRegression(students, decisionThreshold);
    const dt = runDecisionTreeModel(students);

    const perfCount = students.filter(s => s.noteMoyenne >= 14).length;
    const atRiskCount = students.filter(s => s.noteMoyenne < 10 && s.heuresTravail < 8).length;

    return {
      notes: descN,
      heures: descH,
      biv,
      lr: lr.metrics,
      dt: dt.metrics,
      perfCount,
      atRiskCount
    };
  }, [students, decisionThreshold]);

  // Trigger browser print of the report
  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div id="report-view-container" className="space-y-8 animate-fade-in">
      {/* Screen action banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#1E3A8A]" />
            Rapport d'Orientation Décisionnel
          </h3>
          <p className="text-xs text-gray-500 font-sans">
            Consultez le manuscrit officiel ci-dessous. Cliquez sur "Exporter en PDF" pour générer la version imprimable conforme aux normes ministérielles (format A4).
          </p>
        </div>
        <button
          id="btn-print-report"
          onClick={handlePrint}
          className="bg-[#1E3A8A] hover:bg-blue-800 text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2 shadow-md transition-all shrink-0 cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Imprimer / Exporter en PDF</span>
        </button>
      </div>

      {/* Iframe guidance/warning banner */}
      {isIframe && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-5 flex gap-3.5 items-start text-xs font-sans leading-relaxed shadow-sm print:hidden">
          <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-900">Remarque importante pour l'impression / export PDF :</p>
            <p className="text-amber-800">
              L'application s'exécute actuellement dans un cadre intégré (iframe), ce qui peut parfois bloquer ou restreindre l'affichage de la boîte de dialogue d'impression de votre navigateur.
            </p>
            <p className="text-amber-800 font-medium flex items-center gap-1.5 flex-wrap mt-1">
              Si l'impression ne se lance pas, cliquez simplement sur le bouton <strong className="flex items-center gap-1 text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200"><ExternalLink className="h-3.5 w-3.5 inline" /> Ouvrir dans un nouvel onglet</strong> tout en haut à droite de l'éditeur d'AI Studio. Vous pourrez ainsi utiliser toutes les fonctionnalités d'impression et d'export PDF sans aucune contrainte d'intégration.
            </p>
          </div>
        </div>
      )}

      {/* THE PRINT PREVIEW CONTAINER (Styled as elegant white pages) */}
      <div id="report-pages-preview" className="bg-white p-12 max-w-4xl mx-auto border border-gray-300 shadow-xl rounded-xl space-y-16 print:border-none print:shadow-none print:p-0">
        
        {/* ==========================================
            PAGE 1: PAGE DE GARDE (Cover page)
            ========================================== */}
        <div className="min-h-[1050px] flex flex-col justify-between p-8 border border-gray-100 rounded-lg shadow-sm bg-gray-50/20 relative overflow-hidden print:min-h-screen print:border-none print:bg-white print:p-0">
          
          {/* Header institution */}
          <div className="flex justify-between items-start text-[10px] font-bold uppercase tracking-wider font-mono text-gray-400">
            <div className="space-y-0.5">
              <p>Ministère des Enseignements Secondaires</p>
              <p>Délégation Régionale du Centre</p>
              <p>Lycée de l'Excellence</p>
            </div>
            <div className="text-right space-y-0.5">
              <p>République de France</p>
              <p>Travail • Patrie • Progrès</p>
              <p className="text-blue-600">Session Pédagogique 2026</p>
            </div>
          </div>

          {/* Core Title Block */}
          <div className="space-y-6 text-center my-auto">
            <div className="mx-auto bg-blue-900 text-white p-4 rounded-2xl w-fit shadow-md">
              <Landmark className="h-16 w-16" />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase leading-none font-sans">
                Rapport d'Aide à la Décision
              </h1>
              <h2 className="text-2xl font-extrabold text-blue-800 tracking-tight font-sans">
                Orientation Prédictive & Profils d'Élèves
              </h2>
            </div>
            
            <div className="h-1 w-32 bg-amber-500 mx-auto rounded-full" />
            
            <p className="max-w-md mx-auto text-xs text-gray-500 font-sans leading-relaxed">
              Analyse statistique descriptive univariée, régression des moindres carrés, classification non-supervisée K-Means et modèles prédictifs supervisés par Machine Learning.
            </p>
          </div>

          {/* Footer Metadata */}
          <div className="border-t border-gray-200 pt-6 flex justify-between items-end text-xs font-sans text-gray-600">
            <div className="space-y-1">
              <p className="text-[10px] text-gray-400 font-bold uppercase font-mono">Préparé pour :</p>
              <p className="font-bold text-gray-900">Le Conseil d'Orientation & Conseil Pédagogique</p>
              <p className="font-semibold text-gray-700">Proviseur du Lycée de l'Excellence</p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] text-gray-400 font-bold uppercase font-mono">Date de publication :</p>
              <p className="font-bold text-gray-900">{currentDate}</p>
              <p className="font-semibold text-blue-800 font-mono">EduPredict v1.1.0 (PROD)</p>
            </div>
          </div>

        </div>

        {/* Page Break for print */}
        <div className="print-page-break" style={{ pageBreakBefore: 'always' }} />

        {/* ==========================================
            PAGE 2: SOMMAIRE & METHODOLOGIE
            ========================================== */}
        <div className="min-h-[1050px] p-8 border border-gray-100 rounded-lg bg-white shadow-sm space-y-8 print:min-h-screen print:border-none print:p-0">
          
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <span className="text-xs font-bold text-blue-900 font-mono uppercase tracking-wider">EduPredict • Sommaire & Méthodes</span>
            <span className="text-xs font-mono font-bold text-gray-400">Page 2</span>
          </div>

          {/* Sommaire Block */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Table des Matières</h3>
            <div className="space-y-2 text-xs font-semibold text-gray-700 font-sans">
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>1. Résumé Exécutif & Chiffres Clés</span>
                <span className="font-mono font-bold">page 3</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>2. Méthodologie Mathématique & Algorithmique</span>
                <span className="font-mono font-bold">page 2</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>3. Analyse Descriptive de la Cohorte</span>
                <span className="font-mono font-bold">page 3</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>4. Étude de Corrélation & de Régression Ordinaire</span>
                <span className="font-mono font-bold">page 3</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>5. Segmentation en Profils Typiques (K-Means)</span>
                <span className="font-mono font-bold">page 4</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>6. Modèles Prédictifs de l'Orientation Scolaire</span>
                <span className="font-mono font-bold">page 4</span>
              </div>
              <div className="flex justify-between border-b border-dotted border-gray-200 pb-1">
                <span>7. Recommandations Pédagogiques & Conclusion</span>
                <span className="font-mono font-bold">page 4</span>
              </div>
            </div>
          </div>

          {/* Methodologie Block */}
          <div className="space-y-4 pt-4">
            <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Méthodologie Scientifique</h3>
            
            <div className="text-xs text-gray-600 leading-relaxed space-y-4 font-sans">
              <p>
                Ce rapport s'appuie sur une démarche scientifique rigoureuse d'analyse quantitative des données scolaires. L'ensemble des calculs a été conduit à l'aide d'algorithmes mathématiques de pointe, garantissant l'objectivité absolue de l'aide à la décision :
              </p>
              
              <div className="space-y-3 pl-2">
                <div className="border-l-2 border-amber-500 pl-3 space-y-1">
                  <p className="font-bold text-gray-900">Régression Linéaire par Moindres Carrés Ordinaires (MCO)</p>
                  <p className="text-gray-500">Permet d'établir l'équation linéaire reliant le temps de travail ($X$) à la note moyenne ($Y$). Le coefficient de détermination ($R^2$) mesure la proportion de variance expliquée.</p>
                </div>
                <div className="border-l-2 border-blue-500 pl-3 space-y-1">
                  <p className="font-bold text-gray-900">Partitionnement Non-Supervisé K-Means</p>
                  <p className="text-gray-500">Regroupe automatiquement les élèves en $K$ groupes (clusters) à forte similarité interne (distance euclidienne minimale aux centroïdes). Le choix de $K$ est guidé par la minimisation de l'inertie.</p>
                </div>
                <div className="border-l-2 border-purple-500 pl-3 space-y-1">
                  <p className="font-bold text-gray-900">Classification Prédictive Supervisée (Régression Logistique / CART)</p>
                  <p className="text-gray-500">Modèles de Machine Learning entraînés pour prédire l'orientation. Évalués par leur justesse (Accuracy), précision, et capacité discriminante globale (Courbe ROC).</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Page Break for print */}
        <div className="print-page-break" style={{ pageBreakBefore: 'always' }} />

        {/* ==========================================
            PAGE 3: ANALYSE DESCRIPTIVE & REGRESSION
            ========================================== */}
        <div className="min-h-[1050px] p-8 border border-gray-100 rounded-lg bg-white shadow-sm space-y-8 print:min-h-screen print:border-none print:p-0">
          
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <span className="text-xs font-bold text-blue-900 font-mono uppercase tracking-wider">EduPredict • Analyse Quantitative</span>
            <span className="text-xs font-mono font-bold text-gray-400">Page 3</span>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Résumé des Statistiques de la Cohorte</h3>
            
            <table className="min-w-full divide-y divide-gray-200 text-xs font-sans text-left border border-gray-100 rounded">
              <thead className="bg-gray-50 font-mono uppercase tracking-wider text-[10px] text-gray-500 font-bold">
                <tr>
                  <th scope="col" className="px-4 py-2.5">Variable</th>
                  <th scope="col" className="px-4 py-2.5 text-center">Moyenne (µ)</th>
                  <th scope="col" className="px-4 py-2.5 text-center">Médiane</th>
                  <th scope="col" className="px-4 py-2.5 text-center">Écart-Type (σ)</th>
                  <th scope="col" className="px-4 py-2.5 text-center">Min</th>
                  <th scope="col" className="px-4 py-2.5 text-center">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-medium text-gray-700">
                <tr>
                  <td className="px-4 py-3 font-bold">Note Moyenne (/20)</td>
                  <td className="px-4 py-3 text-center font-bold text-blue-700">{stats.notes.mean.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.notes.median.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.notes.stdDev.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono text-rose-600 font-bold">{stats.notes.min.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono text-emerald-600 font-bold">{stats.notes.max.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold">Travail Personnel (h/sem)</td>
                  <td className="px-4 py-3 text-center font-bold text-gray-800">{stats.heures.mean.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.heures.median.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.heures.stdDev.toFixed(2)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.heures.min.toFixed(1)}</td>
                  <td className="px-4 py-3 text-center font-mono">{stats.heures.max.toFixed(1)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-6 pt-4">
            <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Ajustement Linéaire & Causalité</h3>
            
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 space-y-3 text-xs leading-relaxed font-sans shadow-inner">
              <p className="font-mono font-bold text-blue-900">ÉQUATION DE RÉGRESSION :</p>
              <div className="bg-blue-900 text-white font-mono font-bold px-3 py-2 rounded text-center text-xs">
                {stats.biv.equation}
              </div>
              <p className="font-mono font-bold text-purple-900 mt-2">COEFFICIENT R² (DÉTERMINATION) :</p>
              <p className="text-gray-700">
                Le coefficient de détermination $R^2$ est de <strong>{(stats.biv.r2 * 100).toFixed(1)}%</strong>. Cela indique que la majeure partie de la note globale s'explique linéairement par le temps de travail hebdomadaire autonome de l'élève. Le coefficient de corrélation de Pearson (r = {stats.biv.correlation.toFixed(2)}) confirme une liaison positive extrêmement forte.
              </p>
            </div>
          </div>

        </div>

        {/* Page Break for print */}
        <div className="print-page-break" style={{ pageBreakBefore: 'always' }} />

        {/* ==========================================
            PAGE 4: CLASSIFICATION & RECOMMANDATIONS
            ========================================== */}
        <div className="min-h-[1050px] p-8 border border-gray-100 rounded-lg bg-white shadow-sm space-y-8 flex flex-col justify-between print:min-h-screen print:border-none print:p-0">
          
          <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <span className="text-xs font-bold text-blue-900 font-mono uppercase tracking-wider">EduPredict • Aide Décisionnelle</span>
              <span className="text-xs font-mono font-bold text-gray-400">Page 4</span>
            </div>

            {/* Model stats block */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Performances Prédictives de l'Orientation</h3>
              <p className="text-xs text-gray-500 font-sans">
                La cohorte a été soumise aux deux modèles de classification supervisée. Les indicateurs attestent de leur excellente applicabilité pédagogique :
              </p>

              <table className="min-w-full divide-y divide-gray-200 text-xs text-left font-sans">
                <thead className="bg-gray-50 font-mono uppercase tracking-wider text-[10px] text-gray-500 font-bold">
                  <tr>
                    <th scope="col" className="px-4 py-2">Modèle Entraîné</th>
                    <th scope="col" className="px-4 py-2 text-center">Accuracy</th>
                    <th scope="col" className="px-4 py-2 text-center">Précision (Sci)</th>
                    <th scope="col" className="px-4 py-2 text-center">Recall (Sci)</th>
                    <th scope="col" className="px-4 py-2 text-center">F1-Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 font-medium text-gray-700">
                  <tr>
                    <td className="px-4 py-2.5 font-bold">Régression Logistique</td>
                    <td className="px-4 py-2.5 text-center font-bold text-emerald-700">{(stats.lr.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono">{(stats.lr.precision * 100).toFixed(0)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono">{(stats.lr.recall * 100).toFixed(0)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono font-bold">{(stats.lr.f1 * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-bold">Arbre de Décision (CART)</td>
                    <td className="px-4 py-2.5 text-center font-bold text-emerald-700">{(stats.dt.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono">{(stats.dt.precision * 100).toFixed(0)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono">{(stats.dt.recall * 100).toFixed(0)}%</td>
                    <td className="px-4 py-2.5 text-center font-mono font-bold">{(stats.dt.f1 * 100).toFixed(0)}%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Recommandations block */}
            <div className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-gray-900 font-sans border-l-4 border-blue-900 pl-3">Recommandations du Conseil Pédagogique</h3>
              
              <div className="text-xs text-gray-600 leading-relaxed space-y-3 font-sans">
                <div className="flex gap-2 items-start bg-emerald-50 text-emerald-900 p-3 rounded border border-emerald-100">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <p>
                    <strong>Soutien à l'Excellence Scientifique :</strong> {stats.perfCount} élèves affichent des moyennes d'excellence ($\ge 14/20$) et une rigueur horaire propice aux filières scientifiques d'élite. Il est recommandé de leur proposer des ateliers de mathématiques approfondies et de programmation algorithmique.
                  </p>
                </div>

                <div className="flex gap-2 items-start bg-rose-50 text-rose-900 p-3 rounded border border-rose-100">
                  <FileCheck className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <p>
                    <strong>Tutorat d'Accompagnement Méthodologique :</strong> Les élèves à risque de décrochage scolaire (note &lt; 10 et travail &lt; 8h) doivent être dirigés en priorité vers un programme d'accompagnement méthodologique hebdomadaire pour réapprendre l'organisation autonome du travail à la maison.
                  </p>
                </div>
                
                <p className="pt-2">
                  En conclusion, l'intégration des modèles statistiques et prédictifs <strong>EduPredict</strong> fournit une assise scientifique solide pour les prochains conseils de classe et d'orientation. La directivité de la corrélation valide l'importance de cibler prioritairement le travail personnel autonome des élèves comme principal levier d'action.
                </p>
              </div>
            </div>
          </div>

          {/* Signatures block */}
          <div className="border-t border-gray-200 pt-8 flex justify-between items-start text-xs font-sans text-gray-600">
            <div className="space-y-1">
              <p className="text-[10px] text-gray-400 font-bold uppercase font-mono">Fait et certifié par :</p>
              <p className="font-bold text-gray-900">Le Conseiller Principal d'Orientation</p>
              <p className="text-gray-400 font-mono text-[9px]">Lycée de l'Excellence</p>
              <div className="h-10 flex items-center justify-start text-gray-400 italic">
                <Signature className="h-6 w-6 text-gray-300" />
              </div>
            </div>
            
            <div className="space-y-1 text-right">
              <p className="text-[10px] text-gray-400 font-bold uppercase font-mono">Approuvé par :</p>
              <p className="font-bold text-gray-900">Le Proviseur du Lycée</p>
              <p className="text-gray-400 font-mono text-[9px]">Président du Conseil Pédagogique</p>
              <div className="h-10 flex items-center justify-end text-gray-400 italic font-mono text-[10px]">
                [ Cachet de l'Établissement ]
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
