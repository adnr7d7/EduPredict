/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  Users, 
  GraduationCap, 
  CheckSquare, 
  Percent, 
  TrendingUp, 
  Cpu, 
  Compass, 
  Sparkles,
  ArrowRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { Student } from '../types';
import { 
  calculateDescriptiveStats, 
  calculateBivariateStats, 
  trainLogisticRegression,
  findOptimalK,
  getElbowData
} from '../utils/statistics';

interface DashboardViewProps {
  students: Student[];
  onNavigate: (viewId: string) => void;
  decisionThreshold: number;
}

export default function DashboardView({ students, onNavigate, decisionThreshold }: DashboardViewProps) {
  
  // Calculate stats on the fly
  const dashboardStats = useMemo(() => {
    const total = students.length;
    if (total === 0) {
      return {
        total: 0,
        average: 0,
        pctSci: 0,
        pctLit: 0,
        correlation: 0,
        accuracy: 0,
        optimalK: 3,
        perfCount: 0
      };
    }

    // 1. Averages
    const notes = students.map(s => s.noteMoyenne);
    const hours = students.map(s => s.heuresTravail);
    const descStats = calculateDescriptiveStats(notes);
    
    // 2. Orientations
    const sciCount = students.filter(s => s.orientationReelle === 'Scientifique').length;
    const pctSci = (sciCount / total) * 100;
    const pctLit = 100 - pctSci;

    // 3. Correlation
    const bivStats = calculateBivariateStats(notes, hours);

    // 4. ML Model Accuracy (using Logistic Regression as baseline)
    const lrResult = trainLogisticRegression(students, decisionThreshold);
    const accuracy = lrResult.metrics.accuracy;

    // 5. Unsupervised clusters count (optimal K)
    const elbow = getElbowData(students);
    const optimalK = findOptimalK(elbow);

    // 6. High-performers (Note >= 14/20)
    const perfCount = students.filter(s => s.noteMoyenne >= 14).length;

    return {
      total,
      average: descStats.mean,
      pctSci: Math.round(pctSci * 10) / 10,
      pctLit: Math.round(pctLit * 10) / 10,
      correlation: bivStats.correlation,
      accuracy,
      optimalK,
      perfCount
    };
  }, [students, decisionThreshold]);

  // Orientation counts for SVGs
  const sciCount = students.filter(s => s.orientationReelle === 'Scientifique').length;
  const litCount = students.length - sciCount;

  // Grade distributions by hours of study bands:
  // - Low: < 8 hours
  // - Mid: 8 to 15 hours
  // - High: > 15 hours
  const bandsData = useMemo(() => {
    if (students.length === 0) return [];
    
    const bands = [
      { name: 'Soutenu (< 8h)', filter: (s: Student) => s.heuresTravail < 8 },
      { name: 'Régulier (8h-15h)', filter: (s: Student) => s.heuresTravail >= 8 && s.heuresTravail <= 15 },
      { name: 'Intensif (> 15h)', filter: (s: Student) => s.heuresTravail > 15 }
    ];

    return bands.map(b => {
      const filtered = students.filter(b.filter);
      const avg = filtered.length > 0 
        ? filtered.reduce((acc, s) => acc + s.noteMoyenne, 0) / filtered.length 
        : 0;
      return {
        name: b.name,
        count: filtered.length,
        avgNote: Math.round(avg * 100) / 100
      };
    });
  }, [students]);

  // Render donut chart vectors
  const donutData = useMemo(() => {
    if (students.length === 0) return { sciDash: 0, litDash: 100, sciOffset: 0 };
    const total = students.length;
    const pSci = sciCount / total;
    
    // Circle circumference with r=159.15 is ~1000
    const circ = 1000;
    const sciDash = pSci * circ;
    const litDash = circ - sciDash;
    
    return {
      sciDash,
      litDash,
      sciOffset: 250 // Rotates to start from top
    };
  }, [students, sciCount]);

  return (
    <div id="dashboard-view" className="space-y-8 animate-fade-in">
      {/* 4x2 Main Metrics Bento Grid */}
      <div id="kpi-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* KPI 1: Total Students */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Éléves Inscrits</span>
            <h4 className="text-2xl font-extrabold text-gray-900 font-sans">{dashboardStats.total}</h4>
            <p className="text-[10px] text-gray-500 font-medium">Cohorte active de l'établissement</p>
          </div>
        </div>

        {/* KPI 2: General Average */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-[#1E3A8A]/10 p-3 rounded-lg text-[#1E3A8A]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Moyenne Générale</span>
            <h4 className="text-2xl font-extrabold text-[#1E3A8A] font-sans">{dashboardStats.average.toFixed(2)}/20</h4>
            <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              <span>Seuil de passage validé</span>
            </p>
          </div>
        </div>

        {/* KPI 3: Orientation breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Taux Scientifique</span>
            <h4 className="text-2xl font-extrabold text-emerald-600 font-sans">{dashboardStats.pctSci}%</h4>
            <p className="text-[10px] text-gray-500 font-medium">Taux Littéraire : {dashboardStats.pctLit}%</p>
          </div>
        </div>

        {/* KPI 4: Correlation */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-purple-50 p-3 rounded-lg text-purple-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Corrélation Travail-Note</span>
            <h4 className="text-2xl font-extrabold text-purple-600 font-mono">r = {dashboardStats.correlation.toFixed(2)}</h4>
            <p className="text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.2 rounded w-fit">Influence majeure</p>
          </div>
        </div>

        {/* KPI 5: ML Accuracy */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Précision Modèle ML</span>
            <h4 className="text-2xl font-extrabold text-amber-600 font-sans">{(dashboardStats.accuracy * 100).toFixed(0)}%</h4>
            <p className="text-[10px] text-gray-500 font-medium">Régression logistique</p>
          </div>
        </div>

        {/* KPI 6: Optimal Clusters */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-cyan-50 p-3 rounded-lg text-cyan-600">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Nombre de Clusters</span>
            <h4 className="text-2xl font-extrabold text-cyan-600 font-sans">{dashboardStats.optimalK} profils</h4>
            <p className="text-[10px] text-gray-500 font-medium">Algorithme K-Means calculé</p>
          </div>
        </div>

        {/* KPI 7: Performant Students */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="bg-rose-50 p-3 rounded-lg text-rose-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Élèves Performants</span>
            <h4 className="text-2xl font-extrabold text-rose-600 font-sans">{dashboardStats.perfCount}</h4>
            <p className="text-[10px] text-gray-500 font-medium">Moyenne générale ≥ 14/20</p>
          </div>
        </div>

        {/* KPI 8: Orientation Decision Rate */}
        <div className="bg-[#1E3A8A] rounded-xl text-white p-5 shadow-md flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[9px] uppercase tracking-wider text-blue-200 font-mono font-bold">Aide à l'Orientation</span>
            <span className="bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono">Prédicteur</span>
          </div>
          <div className="mt-2">
            <h5 className="text-sm font-bold leading-tight">Conseils d'Orientation Prêts</h5>
            <p className="text-[11px] text-blue-200 leading-normal font-sans">Les modèles supervisés prédisent les recommandations scolaires à {((dashboardStats.accuracy) * 100).toFixed(0)}% de réussite.</p>
          </div>
          <button
            onClick={() => onNavigate('classification')}
            className="mt-3 text-[11px] font-bold text-white hover:text-blue-200 flex items-center gap-1 group self-start cursor-pointer"
          >
            <span>Consulter les prédictions</span>
            <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

      {/* Visualizations grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Visualization 1: Donut orientation breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-sm">Répartition Réelle des Orientations</h4>
            <p className="text-[11px] text-gray-400 font-sans">Répartition globale au sein de la cohorte d'élèves.</p>
          </div>

          {/* Pure SVG Donut Chart */}
          <div className="flex items-center justify-center relative py-2">
            <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 360 360">
              {/* Background circle */}
              <circle cx="180" cy="180" r="159.15" fill="none" stroke="#F3F4F6" strokeWidth="32" />
              
              {/* Literary (Amber color) - bottom layer / background */}
              <circle cx="180" cy="180" r="159.15" fill="none" stroke="#F59E0B" strokeWidth="32" 
                      strokeDasharray="1000" strokeDashoffset="0" />

              {/* Scientific (Blue color) - top layer */}
              <circle cx="180" cy="180" r="159.15" fill="none" stroke="#3B82F6" strokeWidth="32" 
                      strokeDasharray={`${donutData.sciDash} ${donutData.litDash}`} 
                      strokeDashoffset="0" />
            </svg>
            
            {/* Center Absolute Label */}
            <div className="absolute text-center space-y-0.5">
              <span className="text-xs text-gray-400 font-bold uppercase font-mono tracking-wider">Scientifique</span>
              <p className="text-3xl font-black text-gray-800">{dashboardStats.pctSci}%</p>
              <span className="text-[10px] text-gray-500 font-medium font-sans">N = {sciCount} élèves</span>
            </div>
          </div>

          {/* Legends */}
          <div className="grid grid-cols-2 gap-4 text-xs font-semibold pt-2">
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 p-2.5 rounded-lg text-blue-900">
              <div className="h-3 w-3 bg-[#3B82F6] rounded-full shrink-0" />
              <div>
                <p className="font-bold">Scientifique</p>
                <p className="text-[10px] text-blue-600 font-mono">{sciCount} élèves ({dashboardStats.pctSci}%)</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 p-2.5 rounded-lg text-amber-900">
              <div className="h-3 w-3 bg-[#F59E0B] rounded-full shrink-0" />
              <div>
                <p className="font-bold">Littéraire</p>
                <p className="text-[10px] text-amber-600 font-mono">{litCount} élèves ({dashboardStats.pctLit}%)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization 2: Bar Chart - average grade per hours bands */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between space-y-6 lg:col-span-2">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Note Moyenne par Profil de Travail</h4>
              <p className="text-[11px] text-gray-400 font-sans">Corrélation directe entre temps d'étude autonome et performance scolaire.</p>
            </div>
            <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">Échelle: 0 - 20 pts</span>
          </div>

          {/* Interactive SVG Bar chart */}
          <div className="h-56 flex flex-col justify-end relative pt-6 px-4">
            {/* Grid background lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] font-mono text-gray-300 font-bold">
              <div className="border-b border-dashed border-gray-200 pb-1 w-full flex justify-between">
                <span>20/20 (Excellence)</span>
              </div>
              <div className="border-b border-dashed border-gray-200 pb-1 w-full flex justify-between">
                <span>15/20 (Trés Bien)</span>
              </div>
              <div className="border-b border-dashed border-gray-200 pb-1 w-full flex justify-between">
                <span>10/20 (Moyenne Équilibre)</span>
              </div>
              <div className="border-b border-dashed border-gray-200 pb-1 w-full flex justify-between">
                <span>5/20 (Soutien Nécessaire)</span>
              </div>
              <div className="w-full h-1" /> {/* X axis marker */}
            </div>

            {/* Bars */}
            <div className="flex justify-around items-end h-40 z-10">
              {bandsData.map((band, idx) => {
                // Scale 0-20 to %
                const heightPct = (band.avgNote / 20) * 100;
                return (
                  <div key={idx} className="flex flex-col items-center w-24 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-12 bg-[#1E3A8A] text-white text-[10px] font-bold font-mono px-2 py-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                      Note: {band.avgNote.toFixed(2)}/20
                    </div>

                    {/* Bar graphic with nice linear progress gradients */}
                    <div 
                      className={`w-16 rounded-t-lg transition-all duration-500 ease-out shadow-md border-t border-white/20 ${
                        idx === 0 ? 'bg-gradient-to-t from-rose-500 to-rose-400 group-hover:from-rose-600' :
                        idx === 1 ? 'bg-gradient-to-t from-[#3B82F6] to-[#60A5FA] group-hover:from-blue-600' :
                        'bg-gradient-to-t from-[#10B981] to-[#34D399] group-hover:from-emerald-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    
                    {/* Note Float Label on top of bar */}
                    <span className="text-xs font-black font-mono mt-2 text-gray-800">
                      {band.avgNote.toFixed(1)}/20
                    </span>
                    <span className="text-[10px] text-gray-500 font-medium font-sans mt-0.5 truncate max-w-full">
                      {band.name}
                    </span>
                    <span className="text-[9px] text-gray-400 font-mono">
                      n = {band.count} él.
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 flex gap-2.5 text-xs text-gray-600 border border-gray-200/60 leading-relaxed font-sans">
            <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
            <p>
              La tendance est hautement linéaire : les élèves du profil <strong>Intensif (&gt; 15h)</strong> bénéficient d'une moyenne générale nettement supérieure, validant la règle académique d'investissement continu.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
