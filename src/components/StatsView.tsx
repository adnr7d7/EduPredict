/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { BarChart3, Info, HelpCircle } from 'lucide-react';
import { Student, DescriptiveStats } from '../types';
import { calculateDescriptiveStats } from '../utils/statistics';

interface StatsViewProps {
  students: Student[];
}

export default function StatsView({ students }: StatsViewProps) {
  
  // Calculate descriptive stats
  const stats = useMemo(() => {
    if (students.length === 0) {
      return {
        notes: { mean: 0, median: 0, mode: 0, variance: 0, stdDev: 0, min: 0, max: 0, q1: 0, q3: 0, iqr: 0 },
        heures: { mean: 0, median: 0, mode: 0, variance: 0, stdDev: 0, min: 0, max: 0, q1: 0, q3: 0, iqr: 0 }
      };
    }

    const notes = students.map(s => s.noteMoyenne);
    const heures = students.map(s => s.heuresTravail);

    return {
      notes: calculateDescriptiveStats(notes),
      heures: calculateDescriptiveStats(heures)
    };
  }, [students]);

  // Histogram Binning (Note Moyenne, bin size of 2, i.e., [0-2], [2-4], ... [18-20])
  const histogramData = useMemo(() => {
    if (students.length === 0) return [];
    
    const binsCount = 10;
    const binSize = 2;
    const bins = Array.from({ length: binsCount }, (_, i) => ({
      label: `${i * binSize}-${(i + 1) * binSize}`,
      min: i * binSize,
      max: (i + 1) * binSize,
      count: 0
    }));

    students.forEach(s => {
      const val = s.noteMoyenne;
      const binIdx = Math.min(Math.floor(val / binSize), binsCount - 1);
      if (bins[binIdx]) {
        bins[binIdx].count++;
      }
    });

    return bins;
  }, [students]);

  const maxBinCount = Math.max(...histogramData.map(b => b.count)) || 1;

  // Boxplot Dimensions mapping (mapping 0-20 scale to 0-100% relative coordinates for SVG)
  const boxplotCoords = useMemo(() => {
    const s = stats.notes;
    const mapVal = (val: number) => (val / 20) * 100; // Map 0-20 to 0-100 %

    return {
      min: mapVal(s.min),
      q1: mapVal(s.q1),
      median: mapVal(s.median),
      q3: mapVal(s.q3),
      max: mapVal(s.max)
    };
  }, [stats.notes]);

  return (
    <div id="stats-view" className="space-y-8 animate-fade-in">
      
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Analyse Descriptive Univariée</h3>
          <p className="text-xs text-gray-500 font-sans">
            Explorez les statistiques fondamentales et distributions de la cohorte scolaire pour comprendre les dispersions de notes et de temps de travail.
          </p>
        </div>
      </div>

      {/* Main Stats Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h4 className="font-bold text-gray-900 text-sm">Tableau de Synthèse des Métriques Statistiques</h4>
          <span className="text-[10px] text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full font-bold uppercase font-mono">
            Paramètres Unités
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs text-gray-600 divide-y divide-gray-200">
            <thead className="bg-gray-100 text-gray-700 font-bold uppercase font-mono tracking-wider text-[10px]">
              <tr>
                <th scope="col" className="px-6 py-3.5">Indicateur Statistique</th>
                <th scope="col" className="px-6 py-3.5 text-center bg-blue-50/50 text-[#1E3A8A] border-x border-gray-200/60">Variable 1 : Note Moyenne (/20)</th>
                <th scope="col" className="px-6 py-3.5 text-center text-gray-800">Variable 2 : Heures de Travail (h/sem)</th>
                <th scope="col" className="px-6 py-3.5">Signification Administrative</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white font-medium">
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Moyenne (µ)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.mean.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.mean.toFixed(2)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Performance centrale globale de l'établissement</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Médiane (Q2)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.median.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.median.toFixed(2)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Note coupant la cohorte exactement en deux parts égales (50%)</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Mode</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.mode.toFixed(1)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.mode.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Valeur la plus récurrente de la cohorte d'élèves</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Variance (s²)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.variance.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.variance.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Mesure de la dispersion carrée des écarts à la moyenne</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Écart-Type (σ)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.stdDev.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.stdDev.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Dispersion moyenne réelle autour de la moyenne centrale</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Minimum</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-rose-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.min.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.min.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Score de l'élève le plus faible / en grande difficulté</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Maximum</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-emerald-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.max.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.max.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Score maximal relevé, témoignant de l'excellence maximale</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Quartile Inférieur (Q1)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.q1.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.q1.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Seuil sous lequel se situent les 25% des élèves les moins performants</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Quartile Supérieur (Q3)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.q3.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.q3.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Seuil au-dessus duquel se trouvent les 25% des élèves les plus forts</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold text-gray-900">Écart Interquartile (IQR)</td>
                <td className="px-6 py-3.5 text-center font-bold font-mono text-blue-700 bg-blue-50/20 border-x border-gray-100">{stats.notes.iqr.toFixed(2)}</td>
                <td className="px-6 py-3.5 text-center font-mono font-semibold">{stats.heures.iqr.toFixed(1)} h</td>
                <td className="px-6 py-3.5 text-gray-500 font-sans">Étendue des notes des 50% d'élèves de la classe "moyenne"</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Histogram Component */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Histogramme de Distribution des Notes</h4>
              <p className="text-[11px] text-gray-400 font-sans">Comptage de la densité d'effectif par bande de 2 points.</p>
            </div>
            <span className="text-[10px] bg-blue-50 text-blue-600 font-mono font-bold px-2 py-0.5 rounded">N: {students.length}</span>
          </div>

          <div className="h-60 flex flex-col justify-end relative pt-6 px-2">
            {/* Grid y-axis guides */}
            <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between pointer-events-none text-[8px] font-mono text-gray-300 font-bold border-b border-gray-200">
              <div className="border-t border-dashed border-gray-200 w-full pt-1">Max: {maxBinCount} él.</div>
              <div className="border-t border-dashed border-gray-200 w-full pt-1">{Math.round(maxBinCount * 0.66)} él.</div>
              <div className="border-t border-dashed border-gray-200 w-full pt-1">{Math.round(maxBinCount * 0.33)} él.</div>
            </div>

            {/* Bars container */}
            <div className="flex items-end justify-between h-48 z-10">
              {histogramData.map((bin, idx) => {
                const heightPct = (bin.count / maxBinCount) * 100;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 group relative mx-1">
                    {/* Tooltip */}
                    <div className="absolute -top-10 bg-[#1E3A8A] text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                      Note {bin.label} : {bin.count} élèves
                    </div>
                    
                    {/* Bar visual */}
                    <div 
                      className="w-full bg-[#3B82F6] hover:bg-[#1E3A8A] rounded-t-sm transition-all duration-300 ease-out border-t border-white/10"
                      style={{ height: `${Math.max(4, heightPct)}%` }}
                    />
                    
                    {/* Tiny Count visual label */}
                    {bin.count > 0 && (
                      <span className="text-[9px] font-bold text-gray-700 font-mono mt-1 absolute group-hover:-translate-y-4 group-hover:text-white transition-all pointer-events-none">
                        {bin.count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between text-[9px] font-bold font-mono text-gray-400 pt-2 border-t border-gray-300 mt-1">
              {histogramData.map((bin, idx) => (
                <span key={idx} className="flex-1 text-center scale-90 sm:scale-100 truncate">
                  [{bin.label}]
                </span>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200/60 flex gap-2.5 text-xs text-gray-600 leading-relaxed font-sans">
            <Info className="h-4 w-4 text-[#3B82F6] shrink-0 mt-0.5" />
            <p>
              La forme de la distribution témoigne d'une courbe globalement <strong>bimodale</strong> ou asymétrique. Elle révèle la présence de deux groupes distincts (un pic autour de 14-16 et un autre plus faible autour de 6-8), illustrant des écarts importants de soutien éducatif.
            </p>
          </div>
        </div>

        {/* BoxPlot Component */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-sm">Boîte à Moustaches (BoxPlot) de la Note Moyenne</h4>
            <p className="text-[11px] text-gray-400 font-sans">Représentation visuelle des quartiles et de la dispersion.</p>
          </div>

          <div className="h-60 flex flex-col justify-center relative px-4">
            
            {/* BoxPlot Drawing Area */}
            <div className="h-28 w-full bg-gray-50 rounded-lg relative border border-gray-200/50 flex items-center shadow-inner">
              
              {/* Scale reference ticks (0, 5, 10, 15, 20) */}
              <div className="absolute inset-x-0 bottom-1 flex justify-between px-2 text-[9px] font-mono text-gray-400 font-bold border-t border-gray-200 pt-1">
                <span>0/20</span>
                <span>5/20</span>
                <span>10/20</span>
                <span>15/20</span>
                <span>20/20</span>
              </div>

              {/* The Whiskers Line (Min to Max) */}
              <div 
                className="absolute h-[2px] bg-gray-400 border-t border-gray-300"
                style={{ 
                  left: `${boxplotCoords.min}%`, 
                  right: `${100 - boxplotCoords.max}%` 
                }}
              />

              {/* Min boundary marker */}
              <div 
                className="absolute w-[2px] h-10 bg-gray-500"
                style={{ left: `${boxplotCoords.min}%` }}
              >
                <span className="absolute -top-6 -translate-x-1/2 bg-rose-50 text-rose-700 text-[9px] font-mono font-bold px-1 rounded border border-rose-100 shadow-sm whitespace-nowrap">
                  Min: {stats.notes.min.toFixed(2)}
                </span>
              </div>

              {/* Max boundary marker */}
              <div 
                className="absolute w-[2px] h-10 bg-gray-500"
                style={{ left: `${boxplotCoords.max}%` }}
              >
                <span className="absolute -top-6 -translate-x-1/2 bg-emerald-50 text-emerald-700 text-[9px] font-mono font-bold px-1 rounded border border-emerald-100 shadow-sm whitespace-nowrap">
                  Max: {stats.notes.max.toFixed(2)}
                </span>
              </div>

              {/* The IQR Box (Q1 to Q3) */}
              <div 
                className="absolute h-16 bg-[#3B82F6]/20 border-2 border-[#1E3A8A] rounded shadow-sm"
                style={{ 
                  left: `${boxplotCoords.q1}%`, 
                  width: `${boxplotCoords.q3 - boxplotCoords.q1}%` 
                }}
              >
                {/* Q1 Marker Label */}
                <span className="absolute -bottom-6 left-0 -translate-x-1/2 text-[9px] font-bold font-mono text-[#1E3A8A] whitespace-nowrap bg-white px-1 shadow-sm rounded border border-gray-200">
                  Q1: {stats.notes.q1.toFixed(1)}
                </span>
                
                {/* Q3 Marker Label */}
                <span className="absolute -bottom-6 right-0 translate-x-1/2 text-[9px] font-bold font-mono text-[#1E3A8A] whitespace-nowrap bg-white px-1 shadow-sm rounded border border-gray-200">
                  Q3: {stats.notes.q3.toFixed(1)}
                </span>
              </div>

              {/* Median Line (inside the box) */}
              <div 
                className="absolute w-1 h-16 bg-[#1E3A8A]"
                style={{ left: `${boxplotCoords.median}%` }}
              >
                <span className="absolute -top-8 -translate-x-1/2 bg-blue-100 text-[#1E3A8A] text-[10px] font-black font-mono px-1.5 py-0.5 rounded border border-blue-300 shadow whitespace-nowrap">
                  Médiane: {stats.notes.median.toFixed(2)}
                </span>
              </div>

            </div>
          </div>

          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200/50 flex gap-2.5 text-xs text-[#1E3A8A] leading-relaxed font-sans">
            <HelpCircle className="h-4 w-4 text-[#1E3A8A] shrink-0 mt-0.5" />
            <p>
              <strong>Qu'indique cette boîte ?</strong> Elle regroupe la moitié centrale de nos élèves (50% de la classe) dans la boîte colorée. On voit immédiatement que la boîte se situe majoritairement au-dessus du seuil fatidique de la moyenne de 10/20, mais avec une "moustache" inférieure s'étirant bas, signifiant des cas de détresse scolaire marqués.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
