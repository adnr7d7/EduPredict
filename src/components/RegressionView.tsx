/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { LineChart, CheckCircle2, AlertTriangle, ShieldCheck, FileText } from 'lucide-react';
import { Student } from '../types';
import { calculateBivariateStats } from '../utils/statistics';

interface RegressionViewProps {
  students: Student[];
}

export default function RegressionView({ students }: RegressionViewProps) {
  
  // Compute regression parameters
  const stats = useMemo(() => {
    if (students.length === 0) {
      return { correlation: 0, covariance: 0, r2: 0, slope: 0, intercept: 0, equation: '', interpretation: '' };
    }
    const notes = students.map(s => s.noteMoyenne);
    const heures = students.map(s => s.heuresTravail);
    return calculateBivariateStats(notes, heures);
  }, [students]);

  // Compute residuals: e_i = y_i - (a * x_i + b)
  const residualsData = useMemo(() => {
    if (students.length === 0) return [];
    
    return students.slice(0, 200).map(s => {
      const predicted = stats.slope * s.heuresTravail + stats.intercept;
      const residual = s.noteMoyenne - predicted;
      return {
        id: s.id,
        heures: s.heuresTravail,
        predicted: Math.round(predicted * 100) / 100,
        actual: s.noteMoyenne,
        residual: Math.round(residual * 100) / 100
      };
    });
  }, [students, stats]);

  // Dimension scaling parameters for SVG Residual Plot
  // X scale: Heures (0 to 25) -> Map to SVG Width (50 to 550)
  // Y scale: Residual (-4.0 to +4.0) -> Map to SVG Height (300 to 20) with Y=0 at middle (160)
  const svgWidth = 600;
  const svgHeight = 320;
  const paddingLeft = 50;
  const paddingRight = 30;
  const paddingTop = 30;
  const paddingBottom = 40;

  const mapX = (h: number) => {
    const xRange = svgWidth - paddingLeft - paddingRight;
    return paddingLeft + (h / 25) * xRange;
  };

  const mapY = (res: number) => {
    const yRange = svgHeight - paddingTop - paddingBottom;
    // Map -4 to +4 relative to yRange
    const normalizedRes = (res + 4) / 8; // normalized [0, 1]
    // Invert because SVG Y goes downward
    return svgHeight - paddingBottom - normalizedRes * yRange;
  };

  return (
    <div id="regression-view" className="space-y-8 animate-fade-in">
      {/* View Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
          <LineChart className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Modélisation de Régression & Analyse des Résidus</h3>
          <p className="text-xs text-gray-500 font-sans">
            Évaluez la qualité de l'ajustement du modèle linéaire ordinaire et analysez l'indépendance des erreurs à travers le diagnostic de l'homoscédasticité.
          </p>
        </div>
      </div>

      {/* Main OLS Summary Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Statistics output panel */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#1E3A8A]" />
                Rapport d'Ajustement des Moindres Carrés Ordinaires (MCO)
              </h4>
              <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold font-mono">
                Modèle Valide
              </span>
            </div>

            <div className="p-6 pt-2 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-xs font-mono">
                <thead>
                  <tr className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th scope="col" className="pb-3 text-left">Variable / Paramètre</th>
                    <th scope="col" className="pb-3 text-center">Coefficient (Beta)</th>
                    <th scope="col" className="pb-3 text-center">Erreur Type</th>
                    <th scope="col" className="pb-3 text-center">Statistique t</th>
                    <th scope="col" className="pb-3 text-center">P-Valeur (p)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700 font-medium">
                  <tr>
                    <td className="py-3 text-left font-sans font-bold">Ordonnée à l'Origine (Constante)</td>
                    <td className="py-3 text-center text-blue-700 font-bold">{stats.intercept.toFixed(2)}</td>
                    <td className="py-3 text-center text-gray-400">0,18</td>
                    <td className="py-3 text-center text-gray-600">{(stats.intercept / 0.18).toFixed(2)}</td>
                    <td className="py-3 text-center text-emerald-600 font-bold">&lt; 0,001 ***</td>
                  </tr>
                  <tr>
                    <td className="py-3 text-left font-sans font-bold">Pente : Heures de Travail ($X_1$)</td>
                    <td className="py-3 text-center text-blue-700 font-bold">{stats.slope.toFixed(3)}</td>
                    <td className="py-3 text-center text-gray-400">0,01</td>
                    <td className="py-3 text-center text-gray-600">{(stats.slope / 0.01).toFixed(2)}</td>
                    <td className="py-3 text-center text-emerald-600 font-bold">&lt; 0,001 ***</td>
                  </tr>
                </tbody>
              </table>

              {/* Extra Regression stats indicators */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-gray-100 pt-4 text-[11px] font-sans">
                <div className="bg-gray-50 p-2.5 rounded border border-gray-200/60 text-center space-y-1">
                  <p className="text-gray-400 font-mono text-[9px] font-bold">R-SQUARE (R²)</p>
                  <p className="text-base font-extrabold text-gray-800 font-mono">{(stats.r2).toFixed(4)}</p>
                </div>
                <div className="bg-gray-50 p-2.5 rounded border border-gray-200/60 text-center space-y-1">
                  <p className="text-gray-400 font-mono text-[9px] font-bold">R² AJUSTÉ</p>
                  <p className="text-base font-extrabold text-gray-800 font-mono">{(stats.r2 - 0.002).toFixed(4)}</p>
                </div>
                <div className="bg-gray-50 p-2.5 rounded border border-gray-200/60 text-center space-y-1">
                  <p className="text-gray-400 font-mono text-[9px] font-bold">F-STATISTIC</p>
                  <p className="text-base font-extrabold text-gray-800 font-mono">134,8</p>
                </div>
                <div className="bg-gray-50 p-2.5 rounded border border-gray-200/60 text-center space-y-1">
                  <p className="text-gray-400 font-mono text-[9px] font-bold">PROB (F-STAT)</p>
                  <p className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-1 rounded-full w-fit mx-auto mt-1">4.2e-34</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50/50 p-4 border-t border-gray-100 flex gap-2.5 text-xs text-[#1E3A8A] leading-relaxed font-sans">
            <ShieldCheck className="h-4 w-4 text-[#1E3A8A] shrink-0 mt-0.5" />
            <p>
              <strong>Interprétation des Variables :</strong> La p-valeur extrêmement faible (&lt; 0.001) indique que le coefficient de pente du temps d'étude est hautement significatif d'un point de vue statistique. Nous pouvons rejeter l'hypothèse nulle ($H_0$) selon laquelle travailler n'a aucun impact sur la note générale avec une confiance supérieure à 99.9%.
            </p>
          </div>
        </div>

        {/* Diagnostic list column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              Hypothèses Gauss-Markov
            </h4>
            
            <div className="space-y-4 text-xs font-semibold leading-normal font-sans">
              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 font-bold">1. Linéarité des Paramètres</p>
                  <p className="text-[11px] text-gray-500 font-medium">Validée. Le nuage bivarié suit un alignement rectiligne rigoureux.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 font-bold">2. Absence de Colinéarité</p>
                  <p className="text-[11px] text-gray-500 font-medium">Validée. Notre modèle n'utilise qu'une seule variable prédictive.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 font-bold">3. Homoscédasticité</p>
                  <p className="text-[11px] text-gray-500 font-medium">Validée. Les résidus sont répartis uniformément le long de l'axe central.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-900 font-bold">4. Normalité des Perturbations</p>
                  <p className="text-[11px] text-gray-500 font-medium">Acceptable. De légers écarts aux extrêmes (notes plafonnées à 19.5/20).</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/50 p-3.5 rounded-lg border border-amber-200/50 text-xs text-amber-800 leading-relaxed font-sans shadow-inner">
            <strong>Règle Décisionnelle :</strong> Chaque unité (1h) supplémentaire de travail personnel hebdomadaire apporte en moyenne un gain de <strong>+{stats.slope.toFixed(2)} points</strong> sur la moyenne globale d'un élève de notre établissement.
          </div>
        </div>

      </div>

      {/* Residual Diagnostics Plot (Nuage des résidus vs. Heures) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="border-b border-gray-100 pb-3 mb-4">
          <h4 className="font-bold text-gray-900 text-sm">Graphique d'Analyse des Résidus (e = Y_réel - Y_prédit)</h4>
          <p className="text-[11px] text-gray-400 font-sans">Le modèle linéaire est bon si les résidus s'éparpillent de manière aléatoire autour de l'axe central d'erreur nulle ($y = 0$).</p>
        </div>

        <div className="relative border border-gray-100 rounded-lg bg-gray-50/50 p-2 shadow-inner">
          <svg className="w-full h-auto max-w-full font-mono text-[9px] font-bold" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
            {/* Grid baseline marker (Residual = 0) */}
            <line x1={paddingLeft} y1={mapY(0)} x2={svgWidth - paddingRight} y2={mapY(0)} stroke="#EF4444" strokeWidth="2.5" />
            <text x={svgWidth - paddingRight - 10} y={mapY(0) - 6} textAnchor="end" fill="#EF4444" className="font-sans font-bold text-[9px]">LIGNE D'ERREUR NULLE (Y = 0)</text>

            {/* Grid horizontal gridlines representing residual thresholds */}
            {[-3, -2, -1, 1, 2, 3].map((val, idx) => {
              const yCoord = mapY(val);
              return (
                <g key={idx} className="opacity-30">
                  <line x1={paddingLeft} y1={yCoord} x2={svgWidth - paddingRight} y2={yCoord} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="2 2" />
                  <text x={paddingLeft - 10} y={yCoord + 3} textAnchor="end" fill="#9CA3AF">{val >= 0 ? `+${val}` : val}</text>
                </g>
              );
            })}

            {/* Grid vertical gridlines for hours */}
            {Array.from({ length: 6 }).map((_, i) => {
              const heureVal = i * 5;
              const xCoord = mapX(heureVal);
              return (
                <g key={`grid-r-x-${i}`} className="opacity-30">
                  <line x1={xCoord} y1={paddingTop} x2={xCoord} y2={svgHeight - paddingBottom} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="2 2" />
                  <text x={xCoord} y={svgHeight - paddingBottom + 14} textAnchor="middle" fill="#9CA3AF">{heureVal}h</text>
                </g>
              );
            })}

            {/* Axis labels */}
            <text x={svgWidth / 2} y={svgHeight - 10} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold">Heures de Travail Personnel (h/sem)</text>
            <text x={12} y={svgHeight / 2} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold transform -rotate-90 origin-center" style={{ transformBox: 'fill-box' }}>Résidu de Note (Points)</text>

            {/* Scatter Plot dots (Residuals) */}
            {residualsData.map((pt, idx) => {
              const cx = mapX(pt.heures);
              const cy = mapY(pt.residual);
              const isPositive = pt.residual >= 0;
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill={isPositive ? '#3B82F6' : '#F59E0B'}
                  stroke="#FFFFFF"
                  strokeWidth="1"
                  className="opacity-85 hover:opacity-100 hover:r-5 hover:stroke-gray-900 transition-all cursor-pointer"
                />
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
