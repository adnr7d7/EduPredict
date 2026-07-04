/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Info, 
  Layers, 
  Map, 
  BookOpen, 
  ShieldCheck, 
  FileCode,
  Users,
  Terminal,
  Activity,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export default function AboutView() {
  const [activeTab, setActiveTab] = useState<'uml' | 'spec' | 'manual' | 'risks'>('uml');

  return (
    <div id="about-view" className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
          <Info className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Spécifications Techniques & Architecture UML</h3>
          <p className="text-xs text-gray-500 font-sans">
            Consultez le Cahier des Charges d'Entreprise, les diagrammes UML interactifs, le manuel utilisateur et l'analyse de risques de la plateforme EduPredict.
          </p>
        </div>
      </div>

      {/* Navigation Inside About */}
      <div className="flex border-b border-gray-200 bg-white p-1 rounded-lg w-fit border shadow-sm">
        <button
          id="about-tab-uml"
          onClick={() => setActiveTab('uml')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'uml' ? 'bg-[#1E3A8A] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Map className="h-4 w-4" />
          <span>Diagrammes UML (SVG)</span>
        </button>
        <button
          id="about-tab-spec"
          onClick={() => setActiveTab('spec')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'spec' ? 'bg-[#1E3A8A] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Cahier des Charges Pédagogique</span>
        </button>
        <button
          id="about-tab-manual"
          onClick={() => setActiveTab('manual')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'manual' ? 'bg-[#1E3A8A] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Manuel de l'Utilisateur</span>
        </button>
        <button
          id="about-tab-risks"
          onClick={() => setActiveTab('risks')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'risks' ? 'bg-[#1E3A8A] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Analyse des Risques & Plan</span>
        </button>
      </div>

      {/* TAB CONTENT: UML DIAGRAMS */}
      {activeTab === 'uml' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* UML 1: Cas d'Utilisation */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <Users className="h-4.5 w-4.5 text-[#1E3A8A]" />
              Diagramme de Cas d'Utilisation (Use Case Diagram)
            </h4>
            <p className="text-xs text-gray-500 font-sans leading-relaxed">
              Ce diagramme représente les frontières du système et les cas d'utilisation accessibles aux deux acteurs principaux : l'<strong>Administrateur</strong> (Droits complets) et le <strong>Proviseur</strong> (Droits de lecture et rapport).
            </p>
            
            <div className="flex items-center justify-center p-4 bg-gray-50 border border-gray-200/50 rounded-xl">
              <svg className="w-full max-w-2xl h-auto" viewBox="0 0 600 280">
                {/* Boundaries */}
                <rect x="180" y="20" width="240" height="240" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.5" rx="10" />
                <text x="300" y="40" textAnchor="middle" fill="#1E3A8A" className="font-sans font-black text-[11px] tracking-wider uppercase">Système EduPredict</text>

                {/* Actor 1: Administrateur */}
                <g transform="translate(60, 100)">
                  <circle cx="20" cy="20" r="12" fill="#1E3A8A" />
                  <line x1="20" y1="32" x2="20" y2="60" stroke="#1E3A8A" strokeWidth="2.5" />
                  <line x1="5" y1="42" x2="35" y2="42" stroke="#1E3A8A" strokeWidth="2.5" />
                  <line x1="20" y1="60" x2="8" y2="85" stroke="#1E3A8A" strokeWidth="2.5" />
                  <line x1="20" y1="60" x2="32" y2="85" stroke="#1E3A8A" strokeWidth="2.5" />
                  <text x="20" y="105" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[10px]">Administrateur</text>
                </g>

                {/* Actor 2: Proviseur */}
                <g transform="translate(500, 100)">
                  <circle cx="20" cy="20" r="12" fill="#10B981" />
                  <line x1="20" y1="32" x2="20" y2="60" stroke="#10B981" strokeWidth="2.5" />
                  <line x1="5" y1="42" x2="35" y2="42" stroke="#10B981" strokeWidth="2.5" />
                  <line x1="20" y1="60" x2="8" y2="85" stroke="#10B981" strokeWidth="2.5" />
                  <line x1="20" y1="60" x2="32" y2="85" stroke="#10B981" strokeWidth="2.5" />
                  <text x="20" y="105" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[10px]">Proviseur (User)</text>
                </g>

                {/* Use Cases inside Boundary */}
                <g transform="translate(200, 50)">
                  <ellipse cx="100" cy="25" rx="80" ry="18" fill="#F3F4F6" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="100" y="28" textAnchor="middle" fill="#1F2937" className="font-sans font-bold text-[9px]">Générer Données & Seed</text>
                </g>
                <g transform="translate(200, 110)">
                  <ellipse cx="100" cy="25" rx="80" ry="18" fill="#F3F4F6" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="100" y="28" textAnchor="middle" fill="#1F2937" className="font-sans font-bold text-[9px]">Consulter Stats & K-Means</text>
                </g>
                <g transform="translate(200, 170)">
                  <ellipse cx="100" cy="25" rx="80" ry="18" fill="#F3F4F6" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="100" y="28" textAnchor="middle" fill="#1F2937" className="font-sans font-bold text-[9px]">Générer Rapport PDF</text>
                </g>

                {/* Relationships (Lines) */}
                <line x1="100" y1="140" x2="198" y2="75" stroke="#1E3A8A" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="100" y1="150" x2="198" y2="135" stroke="#1E3A8A" strokeWidth="1.5" />
                <line x1="100" y1="160" x2="198" y2="195" stroke="#1E3A8A" strokeWidth="1.5" />

                <line x1="500" y1="150" x2="402" y2="135" stroke="#10B981" strokeWidth="1.5" />
                <line x1="500" y1="160" x2="402" y2="195" stroke="#10B981" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* UML 2: Diagramme de Classes */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <FileCode className="h-4.5 w-4.5 text-[#1E3A8A]" />
              Diagramme de Classes (Class Diagram)
            </h4>
            <p className="text-xs text-gray-500 font-sans leading-relaxed">
              Ce modèle présente l'organisation logique de notre code TypeScript : les structures de données (Student), les configurations de paramètres de simulation, et les types d'analyses statistiques unifiées.
            </p>
            
            <div className="flex items-center justify-center p-4 bg-gray-50 border border-gray-200/50 rounded-xl">
              <svg className="w-full max-w-2xl h-auto" viewBox="0 0 600 240">
                {/* Class Student */}
                <g transform="translate(40, 20)">
                  <rect x="0" y="0" width="180" height="200" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" rx="4" />
                  <rect x="0" y="0" width="180" height="28" fill="#1E3A8A" rx="4" />
                  <text x="90" y="18" textAnchor="middle" fill="#FFFFFF" className="font-sans font-black text-[10px] uppercase">Student (Interface)</text>
                  
                  {/* Attributes */}
                  <text x="10" y="48" fill="#374151" className="font-mono text-[9px]">+ id: string</text>
                  <text x="10" y="64" fill="#374151" className="font-mono text-[9px]">+ nom: string</text>
                  <text x="10" y="80" fill="#374151" className="font-mono text-[9px]">+ prenom: string</text>
                  <text x="10" y="96" fill="#374151" className="font-mono text-[9px]">+ noteMoyenne: number</text>
                  <text x="10" y="112" fill="#374151" className="font-mono text-[9px]">+ heuresTravail: number</text>
                  <text x="10" y="128" fill="#374151" className="font-mono text-[9px]">+ assiduite: number</text>
                  <text x="10" y="144" fill="#374151" className="font-mono text-[9px]">+ orientationReelle: string</text>
                  <text x="10" y="160" fill="#374151" className="font-mono text-[9px]">+ cluster: number</text>
                </g>

                {/* Association arrow */}
                <g transform="translate(220, 110)">
                  <line x1="0" y1="0" x2="140" y2="0" stroke="#4B5563" strokeWidth="1.5" />
                  <polygon points="140,0 130,-5 130,5" fill="#4B5563" />
                  <text x="70" y="-8" textAnchor="middle" fill="#4B5563" className="font-sans font-semibold text-[9px]">Génère 1..*</text>
                </g>

                {/* Class DataGenerator */}
                <g transform="translate(360, 50)">
                  <rect x="0" y="0" width="200" height="130" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2" rx="4" />
                  <rect x="0" y="0" width="200" height="28" fill="#3B82F6" rx="4" />
                  <text x="100" y="18" textAnchor="middle" fill="#FFFFFF" className="font-sans font-black text-[10px] uppercase">DataGenerator (Module)</text>

                  {/* Attributes */}
                  <text x="10" y="48" fill="#374151" className="font-mono text-[9px]">- PRENOMS: string[]</text>
                  <text x="10" y="64" fill="#374151" className="font-mono text-[9px]">- NOMS_FAMILLE: string[]</text>
                  
                  {/* Divider line */}
                  <line x1="0" y1="75" x2="200" y2="75" stroke="#E5E7EB" />
                  
                  {/* Methods */}
                  <text x="10" y="94" fill="#1F2937" className="font-mono text-[9px]">+ generateDataset(p): Student[]</text>
                  <text x="10" y="110" fill="#1F2937" className="font-mono text-[9px]">+ boxMullerNormal(): number</text>
                </g>
              </svg>
            </div>
          </div>

          {/* UML 3: Diagramme d'Activité */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <Activity className="h-4.5 w-4.5 text-[#10B981]" />
              Diagramme d'Activité (K-Means Flowchart)
            </h4>
            <p className="text-xs text-gray-500 font-sans leading-relaxed">
              Ce diagramme d'activité décrit de manière séquentielle le processus interne de l'algorithme de partitionnement K-Means (Lloyd's heuristic) exécuté pour classifier nos profils scolaires.
            </p>
            
            <div className="flex items-center justify-center p-4 bg-gray-50 border border-gray-200/50 rounded-xl">
              <svg className="w-full max-w-2xl h-auto" viewBox="0 0 600 240">
                {/* Start Node */}
                <circle cx="50" cy="110" r="10" fill="#1F2937" />
                <line x1="60" y1="110" x2="100" y2="110" stroke="#4B5563" strokeWidth="1.5" />
                <polygon points="100,110 92,106 92,114" fill="#4B5563" />

                {/* Step 1: Init Centroids */}
                <g transform="translate(100, 85)">
                  <rect x="0" y="0" width="100" height="50" rx="6" fill="#FFFFFF" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="50" y="24" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[9px]">Placer K</text>
                  <text x="50" y="36" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[9px]">Centroïdes</text>
                </g>
                <line x1="200" y1="110" x2="230" y2="110" stroke="#4B5563" strokeWidth="1.5" />
                <polygon points="230,110 222,106 222,114" fill="#4B5563" />

                {/* Step 2: Assign points */}
                <g transform="translate(230, 85)">
                  <rect x="0" y="0" width="100" height="50" rx="6" fill="#FFFFFF" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="50" y="24" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[9px]">Associer points</text>
                  <text x="50" y="36" textAnchor="middle" fill="#111827" className="font-sans font-bold text-[9px]">au plus proche</text>
                </g>
                <line x1="330" y1="110" x2="360" y2="110" stroke="#4B5563" strokeWidth="1.5" />
                <polygon points="360,110 352,106 352,114" fill="#4B5563" />

                {/* Decision Diamond: Centroids stable? */}
                <g transform="translate(360, 90)">
                  <polygon points="20,0 40,20 20,40 0,20" fill="#FFFFFF" stroke="#4B5563" strokeWidth="1.5" />
                  <text x="20" y="24" textAnchor="middle" fill="#111827" className="font-sans font-black text-[9px]">Stable ?</text>
                </g>

                {/* Path No (loop back) */}
                <line x1="380" y1="90" x2="380" y2="40" stroke="#F59E0B" strokeWidth="1.5" />
                <line x1="380" y1="40" x2="150" y2="40" stroke="#F59E0B" strokeWidth="1.5" />
                <line x1="150" y1="40" x2="150" y2="85" stroke="#F59E0B" strokeWidth="1.5" />
                <polygon points="150,85 146,77 154,77" fill="#F59E0B" />
                <text x="270" y="32" textAnchor="middle" fill="#F59E0B" className="font-sans font-bold text-[9px]">NON (Recalculer les moyennes)</text>

                {/* Path Yes (Proceed to end) */}
                <line x1="400" y1="110" x2="450" y2="110" stroke="#10B981" strokeWidth="1.5" />
                <polygon points="450,110 442,106 442,114" fill="#10B981" />
                <text x="425" y="100" textAnchor="middle" fill="#10B981" className="font-sans font-bold text-[9px]">OUI</text>

                {/* Step 3: End state */}
                <g transform="translate(450, 95)">
                  <circle cx="15" cy="15" r="15" fill="none" stroke="#10B981" strokeWidth="1.5" />
                  <circle cx="15" cy="15" r="10" fill="#10B981" />
                </g>
                <text x="465" y="140" textAnchor="middle" fill="#10B981" className="font-sans font-bold text-[9px]">Fin (Convergence)</text>
              </svg>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: ENTERPRISE CAHIER DES CHARGES */}
      {activeTab === 'spec' && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6 animate-fade-in font-sans">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-lg">Cahier des Charges Spécifications Entreprise</h4>
            <p className="text-xs text-gray-400">Ce document formalise les critères d'acceptation, d'architecture et d'implémentation d'EduPredict.</p>
          </div>

          <div className="space-y-6 text-xs text-gray-600 leading-relaxed">
            
            {/* Section 1: Objectifs institutionnels */}
            <div className="space-y-2">
              <h5 className="font-extrabold text-gray-900 text-sm">1. Objectifs Stratégiques & Portée</h5>
              <p>
                EduPredict s'inscrit dans les chantiers de modernisation numérique du Secrétariat d'État à l'Éducation. Face à l'augmentation des taux d'échec dans l'enseignement supérieur, le logiciel d'orientation doit agir dès le cycle secondaire pour guider de manière préventive les choix de spécialités scientifiques ou littéraires.
              </p>
            </div>

            {/* Section 2: Modèle de Données Physique */}
            <div className="space-y-2">
              <h5 className="font-extrabold text-gray-900 text-sm">2. Modèle de Données Physique & Variables</h5>
              <p>Le système modélise de manière stricte les variables scolaires suivantes :</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Note Moyenne (/20) :</strong> Résultat général cumulatif trimestriel d'un élève.</li>
                <li><strong>Heures de Travail (h/semaine) :</strong> Déclaration hebdomadaire du temps d'étude autonome à domicile.</li>
                <li><strong>Assiduité (%) :</strong> Taux de présence effectif constaté par la vie scolaire.</li>
                <li><strong>Participation (%) :</strong> Score de participation active en classe évalué par les professeurs.</li>
                <li><strong>Orientation Cible :</strong> Fiche de recommandation (Scientifique ou Littéraire) calculée par l'intelligence artificielle.</li>
              </ul>
            </div>

            {/* Section 3: Charte Graphique */}
            <div className="space-y-2">
              <h5 className="font-extrabold text-gray-900 text-sm">3. Charte Graphique & Design System</h5>
              <p>Conformément aux directives de design des services ministériels, EduPredict implémente la charte suivante :</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 font-mono text-[10px]">
                <div className="border border-gray-200 rounded p-3 text-center space-y-1">
                  <div className="h-6 bg-[#1E3A8A] rounded" />
                  <p className="font-bold">Bleu Institution</p>
                  <p className="text-gray-400">#1E3A8A</p>
                </div>
                <div className="border border-gray-200 rounded p-3 text-center space-y-1">
                  <div className="h-6 bg-[#3B82F6] rounded" />
                  <p className="font-bold">Bleu Clair</p>
                  <p className="text-gray-400">#3B82F6</p>
                </div>
                <div className="border border-gray-200 rounded p-3 text-center space-y-1">
                  <div className="h-6 bg-[#10B981] rounded" />
                  <p className="font-bold">Vert Succès</p>
                  <p className="text-gray-400">#10B981</p>
                </div>
                <div className="border border-gray-200 rounded p-3 text-center space-y-1">
                  <div className="h-6 bg-[#F59E0B] rounded" />
                  <p className="font-bold">Orange</p>
                  <p className="text-gray-400">#F59E0B</p>
                </div>
              </div>
            </div>

            {/* Section 4: Critères d'acceptation */}
            <div className="space-y-2">
              <h5 className="font-extrabold text-gray-900 text-sm">4. Critères d'Acceptation & Plan de Tests</h5>
              <p>Chaque module fait l'objet de critères stricts de conformité validation :</p>
              <table className="min-w-full divide-y divide-gray-200 border border-gray-100 rounded text-[11px]">
                <thead className="bg-gray-50 text-gray-500 font-bold">
                  <tr>
                    <th scope="col" className="px-3 py-2 text-left">Module</th>
                    <th scope="col" className="px-3 py-2 text-left">Test d'Acceptation Requis</th>
                    <th scope="col" className="px-3 py-2 text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-600 font-medium">
                  <tr>
                    <td className="px-3 py-2 font-bold text-gray-900">Générateur</td>
                    <td className="px-3 py-2">La génération doit donner exactement le même échantillon d'élèves pour un seed et une taille identiques (Déterminisme).</td>
                    <td className="px-3 py-2 text-center text-emerald-600 font-bold flex items-center justify-center gap-1"><CheckCircle className="h-3.5 w-3.5" /> Conforme</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-gray-900">Régression</td>
                    <td className="px-3 py-2">Le coefficient de détermination R² calculé sur le dataset par défaut doit dépasser 60% pour valider la modélisation.</td>
                    <td className="px-3 py-2 text-center text-emerald-600 font-bold flex items-center justify-center gap-1"><CheckCircle className="h-3.5 w-3.5" /> Conforme</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-gray-900">Classification</td>
                    <td className="px-3 py-2">L'Accuracy globale des algorithmes de Machine Learning supervisés doit dépasser 85% de prédictions correctes.</td>
                    <td className="px-3 py-2 text-center text-emerald-600 font-bold flex items-center justify-center gap-1"><CheckCircle className="h-3.5 w-3.5" /> Conforme</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* TAB CONTENT: MANUEL UTILISATEUR */}
      {activeTab === 'manual' && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6 animate-fade-in font-sans text-xs text-gray-600 leading-relaxed">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-lg">Manuel de l'Utilisateur Final</h4>
            <p className="text-xs text-gray-400">Ce guide vous accompagne pas à pas dans l'exploitation quotidienne des fonctionnalités de la plateforme.</p>
          </div>

          <div className="space-y-4">
            <h5 className="font-extrabold text-gray-900 text-sm">Étape 1 : Génération et Initialisation du Système (Admin)</h5>
            <p>
              Naviguez dans l'onglet <strong>Génération de Données</strong>. Choisissez un seed aléatoire numérique et réglez l'échantillon d'élèves (ex. 300 élèves). Cliquez sur <strong>Générer le Dataset</strong>. L'échantillon apparaît instantanément dans la grille sous-jacente. Vous pouvez filtrer la grille ou exporter le tout en fichier CSV exploitable sous Microsoft Excel en cliquant sur <strong>Exporter en CSV</strong>.
            </p>

            <h5 className="font-extrabold text-gray-900 text-sm">Étape 2 : Consultation des Statistiques Cohorte (Proviseur & Conseillers)</h5>
            <p>
              L'onglet <strong>Analyse Descriptive</strong> calcule automatiquement les paramètres clés d'apprentissage de votre classe : la moyenne, la médiane, et l'écart-type. Les graphiques <strong>Histogramme</strong> et <strong>BoxPlot</strong> dessinent instantanément la dispersion globale pour repérer les écarts de niveau.
            </p>

            <h5 className="font-extrabold text-gray-900 text-sm">Étape 3 : Évaluation du Lien Heures-Note (Modélisation)</h5>
            <p>
              Ouvrez les onglets <strong>Analyse Bivariée</strong> ou <strong>Modèle Régression</strong>. L'équation de la droite d'ajustement modélise la tendance : elle démontre combien de points de moyenne générale l'élève gagne en travaillant une heure supplémentaire à la maison. Cliquez sur les cercles du nuage de points pour inspecter individuellement la fiche de chaque élève.
            </p>

            <h5 className="font-extrabold text-gray-900 text-sm">Étape 4 : Consultation des Modèles ML & Impression du Rapport</h5>
            <p>
              Consultez l'onglet <strong>Classification ML</strong> pour évaluer l'exactitude prédictive des filières. Enfin, l'onglet <strong>Rapport d'Orientation</strong> compile l'intégralité de ces données dans un manuscrit officiel structuré. Cliquez sur <strong>Imprimer / Exporter en PDF</strong> pour générer la version imprimée ou l'enregistrer dans vos archives numériques.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT: RISKS ANALYSIS */}
      {activeTab === 'risks' && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6 animate-fade-in font-sans text-xs text-gray-600 leading-relaxed">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-lg">Analyse des Risques & Plan de Mitigaton</h4>
            <p className="text-xs text-gray-400">Cartographie des risques opérationnels et techniques liés au déploiement du logiciel d'orientation.</p>
          </div>

          <div className="space-y-4">
            <table className="min-w-full divide-y divide-gray-200 border border-gray-100 rounded text-[11px]">
              <thead className="bg-gray-50 text-gray-500 font-bold">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left">Identifiant Risque</th>
                  <th scope="col" className="px-3 py-2 text-left">Description de la Menace</th>
                  <th scope="col" className="px-3 py-2 text-center">Criticité</th>
                  <th scope="col" className="px-3 py-2 text-left">Stratégie de Mitigation Pédagogique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-600 font-medium">
                <tr>
                  <td className="px-3 py-3 font-bold font-mono text-[#1E3A8A]">R-01 : Biais Algorithmique</td>
                  <td className="px-3 py-3">Le modèle pourrait pénaliser systématiquement les élèves ayant un temps de travail bas mais une forte efficacité innée.</td>
                  <td className="px-3 py-3 text-center"><span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[9px]">Moyenne</span></td>
                  <td className="px-3 py-3 text-gray-500">Ajout du critère de participation et de notes d'assiduité comme garde-fous, et maintien de la primauté souveraine du Conseil des Professeurs.</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-bold font-mono text-[#1E3A8A]">R-02 : Sécurité des Données</td>
                  <td className="px-3 py-3">Fuite accidentelle de fichiers d'élèves contenant des données de performance nominatives sensibles.</td>
                  <td className="px-3 py-3 text-center"><span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[9px]">Critique</span></td>
                  <td className="px-3 py-3 text-gray-500">Exécution locale stricte dans le navigateur de l'utilisateur (client-side application), évitant tout transfert de base de données d'élèves sur des serveurs tiers.</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-bold font-mono text-[#1E3A8A]">R-03 : Décrochage de Motivation</td>
                  <td className="px-3 py-3">Une prédiction d'orientation défavorable (Littéraire) pourrait décourager un élève visant initialement une filière scientifique.</td>
                  <td className="px-3 py-3 text-center"><span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[9px]">Élevée</span></td>
                  <td className="px-3 py-3 text-gray-500">Présentation pédagogique de la prédiction comme un "indice d'effort nécessaire" et non comme une interdiction définitive d'accès.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
