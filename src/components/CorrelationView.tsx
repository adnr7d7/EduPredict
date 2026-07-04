/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { TrendingUp, HelpCircle, Star, Info, Layers } from 'lucide-react';
import { Student } from '../types';
import { calculateBivariateStats } from '../utils/statistics';

interface CorrelationViewProps {
  students: Student[];
}

export default function CorrelationView({ students }: CorrelationViewProps) {
  const [hoveredStudent, setHoveredStudent] = useState<Student | null>(null);

  // Calculate stats
  const bivStats = useMemo(() => {
    if (students.length === 0) {
      return { correlation: 0, covariance: 0, r2: 0, slope: 0, intercept: 0, equation: '', interpretation: '' };
    }
    const notes = students.map(s => s.noteMoyenne);
    const heures = students.map(s => s.heuresTravail);
    return calculateBivariateStats(notes, heures);
  }, [students]);

  // Dimension scaling parameters for SVG Scatter Plot
  // X scale: Heures (0 to 25) -> Map to SVG Width (50 to 550)
  // Y scale: Note (0 to 20) -> Map to SVG Height (250 to 20) - inverted for screen coords
  const svgWidth = 600;
  const svgHeight = 350;
  const paddingLeft = 50;
  const paddingRight = 30;
  const paddingTop = 30;
  const paddingBottom = 40;

  const mapX = (h: number) => {
    const xRange = svgWidth - paddingLeft - paddingRight;
    return paddingLeft + (h / 25) * xRange;
  };

  const mapY = (n: number) => {
    const yRange = svgHeight - paddingTop - paddingBottom;
    // Invert because SVG Y goes downward
    return svgHeight - paddingBottom - (n / 20) * yRange;
  };

  // Generate coordinate mappings for students (limit to 250 for speed and clarity)
  const plotPoints = useMemo(() => {
    const subset = students.slice(0, 250);
    return subset.map(s => ({
      student: s,
      cx: mapX(s.heuresTravail),
      cy: mapY(s.noteMoyenne)
    }));
  }, [students]);

  // Regression line coordinates
  // Start of line (h = 2)
  // End of line (h = 24)
  const regressionLineCoords = useMemo(() => {
    const x1 = 2;
    const y1 = bivStats.slope * x1 + bivStats.intercept;
    const x2 = 24;
    const y2 = bivStats.slope * x2 + bivStats.intercept;

    return {
      x1: mapX(x1),
      y1: mapY(y1),
      x2: mapX(x2),
      y2: mapY(y2)
    };
  }, [bivStats]);

  return (
    <div id="correlation-view" className="space-y-8 animate-fade-in">
      {/* View Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Analyse Bivariée & Régression Linéaire</h3>
          <p className="text-xs text-gray-500 font-sans">
            Comprenez la corrélation mathématique directe entre Heures de Travail Personnel et Note Moyenne, représentée graphiquement par nuage de points et droite d'ajustement.
          </p>
        </div>
      </div>

      {/* Top statistical highlights cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pearson correlation coeff card */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Pearson (r)</span>
          <h4 className="text-3xl font-extrabold text-[#1E3A8A] font-mono mt-1">r = {bivStats.correlation.toFixed(2)}</h4>
          <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded w-fit mt-1">Corrélation très forte</p>
        </div>

        {/* Covariance card */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Covariance (cov)</span>
          <h4 className="text-3xl font-extrabold text-gray-800 font-mono mt-1">{bivStats.covariance.toFixed(2)}</h4>
          <p className="text-[10px] text-gray-500 font-medium mt-1">Écarts croisés cumulés de cohorte</p>
        </div>

        {/* Coefficient R2 card */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold">Coeff. de Détermination (R²)</span>
          <h4 className="text-3xl font-extrabold text-purple-700 font-mono mt-1">{(bivStats.r2 * 100).toFixed(1)}%</h4>
          <p className="text-[10px] text-purple-600 font-medium mt-1">Explication de la variance</p>
        </div>

        {/* Equation card */}
        <div className="bg-[#1E3A8A] text-white rounded-xl p-5 shadow flex flex-col justify-between">
          <span className="text-[9px] uppercase tracking-wider text-blue-200 font-mono font-bold">Équation Prédictive</span>
          <h4 className="text-xs font-bold font-mono mt-1 leading-relaxed bg-blue-950 p-1.5 rounded text-blue-300">
            {bivStats.equation}
          </h4>
          <p className="text-[9px] text-blue-200 font-sans mt-1">Modèle par Moindres Carrés Ordinaires</p>
        </div>
      </div>

      {/* Scatter plot grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Scatter plot chart card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-gray-900 text-sm">Nuage de Points (Scatter Plot) & Droite Législative</h4>
            <p className="text-[11px] text-gray-400 font-sans mb-4">Interagissez avec les cercles d'élèves. Couleur : Bleu = Scientifique, Orange = Littéraire.</p>
          </div>

          {/* Interactive SVG Chart */}
          <div className="relative border border-gray-100 rounded-lg bg-gray-50/50 p-2 shadow-inner">
            <svg 
              className="w-full h-auto max-w-full font-mono text-[9px] font-bold" 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            >
              {/* Background grid lines */}
              {Array.from({ length: 5 }).map((_, i) => {
                const noteVal = i * 5;
                const yCoord = mapY(noteVal);
                return (
                  <g key={`grid-y-${i}`} className="opacity-40">
                    <line x1={paddingLeft} y1={yCoord} x2={svgWidth - paddingRight} y2={yCoord} stroke="#D1D5DB" strokeWidth="1" strokeDasharray="3 3" />
                    <text x={paddingLeft - 10} y={yCoord + 3} textAnchor="end" fill="#9CA3AF">{noteVal}/20</text>
                  </g>
                );
              })}

              {Array.from({ length: 6 }).map((_, i) => {
                const heureVal = i * 5;
                const xCoord = mapX(heureVal);
                return (
                  <g key={`grid-x-${i}`} className="opacity-40">
                    <line x1={xCoord} y1={paddingTop} x2={xCoord} y2={svgHeight - paddingBottom} stroke="#D1D5DB" strokeWidth="1" strokeDasharray="3 3" />
                    <text x={xCoord} y={svgHeight - paddingBottom + 14} textAnchor="middle" fill="#9CA3AF">{heureVal}h</text>
                  </g>
                );
              })}

              {/* Axes labels */}
              <text x={svgWidth / 2} y={svgHeight - 10} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold">Heures de Travail Personnel Hebdomadaire</text>
              <text x={12} y={svgHeight / 2} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold transform -rotate-90 origin-center" style={{ transformBox: 'fill-box' }}>Note Moyenne (/20)</text>

              {/* The Fitted Linear Regression Line */}
              <line 
                x1={regressionLineCoords.x1} 
                y1={regressionLineCoords.y1} 
                x2={regressionLineCoords.x2} 
                y2={regressionLineCoords.y2} 
                stroke="#1E3A8A" 
                strokeWidth="3.5" 
                strokeLinecap="round"
                className="shadow-sm"
              />

              {/* Plot dots */}
              {plotPoints.map(({ student, cx, cy }) => {
                const isHovered = hoveredStudent?.id === student.id;
                const fillCol = student.orientationReelle === 'Scientifique' ? '#3B82F6' : '#F59E0B';
                return (
                  <circle
                    key={student.id}
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 7.5 : 4.5}
                    fill={fillCol}
                    stroke={isHovered ? '#1E3A8A' : '#FFFFFF'}
                    strokeWidth={isHovered ? 2.5 : 1.2}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredStudent(student)}
                    onMouseLeave={() => setHoveredStudent(null)}
                  />
                );
              })}
            </svg>

            {/* Float HUD card on hover */}
            {hoveredStudent && (
              <div className="absolute top-4 right-4 bg-[#1E3A8A] text-white p-3 rounded-lg shadow-lg border border-blue-400/20 text-[11px] space-y-1.5 w-52 pointer-events-none transition-all font-mono">
                <p className="font-sans font-bold border-b border-blue-800 pb-1 flex justify-between">
                  <span>{hoveredStudent.nom} {hoveredStudent.prenom}</span>
                  <span className="text-blue-300">{hoveredStudent.id}</span>
                </p>
                <p>Note: <strong className="text-emerald-300">{hoveredStudent.noteMoyenne.toFixed(2)}/20</strong></p>
                <p>Travail: <strong>{hoveredStudent.heuresTravail} h/sem</strong></p>
                <p>Assiduité: <strong>{hoveredStudent.assiduite}%</strong></p>
                <p>Orientation: <span className="bg-white/10 px-1 py-0.2 rounded font-bold">{hoveredStudent.orientationReelle}</span></p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic statistical interpretation card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-gray-100 pb-3 flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500 shrink-0" />
              <h4 className="font-bold text-gray-900 text-sm">Interprétation Automatique</h4>
            </div>
            
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 space-y-2 text-xs text-[#1E3A8A] leading-relaxed font-sans shadow-inner">
              <div className="flex items-center gap-2 font-extrabold uppercase font-mono tracking-wider">
                <Layers className="h-4 w-4" />
                <span>Verdict du Statisticien</span>
              </div>
              <p>{bivStats.interpretation}</p>
            </div>

            <div className="text-xs text-gray-600 leading-relaxed space-y-2 font-sans pt-2">
              <p className="font-bold text-gray-800">Note Méthodologique :</p>
              <p>Le <strong>coefficient de détermination (R²)</strong> de {(bivStats.r2 * 100).toFixed(1)}% signifie que {(bivStats.r2 * 100).toFixed(0)}% des différences de notes s'expliquent uniquement par le nombre d'heures de travail hebdomadaires déclarées. Les {(100 - bivStats.r2 * 100).toFixed(0)}% restants relèvent d'autres facteurs non capturés par ce modèle linéaire (ex. participation en classe, écoute passive, niveau socio-éducatif, etc.).</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg text-[11px] text-gray-500 font-mono leading-relaxed border border-gray-200/50">
            * Seules les 250 premières lignes du dataset sont affichées ci-contre pour assurer un rendu fluide.
          </div>
        </div>

      </div>
    </div>
  );
}
