/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { Compass, Sparkles, HelpCircle, Activity, ShieldCheck, Cpu } from 'lucide-react';
import { Student, ClusterInfo } from '../types';
import { runKMeans, getElbowData, findOptimalK } from '../utils/statistics';

interface ClusteringViewProps {
  students: Student[];
}

export default function ClusteringView({ students }: ClusteringViewProps) {
  const [autoSelectK, setAutoSelectK] = useState(true);
  const [manualK, setManualK] = useState(3);

  // Compute elbow data (K=1 to 6)
  const elbowData = useMemo(() => {
    return getElbowData(students);
  }, [students]);

  // Find optimal K automatically
  const optimalK = useMemo(() => {
    return findOptimalK(elbowData);
  }, [elbowData]);

  // Actual selected K
  const activeK = autoSelectK ? optimalK : manualK;

  // Run K-Means with activeK
  const kmeansResult = useMemo(() => {
    return runKMeans(students, activeK);
  }, [students, activeK]);

  // Cluster colors mapping (up to 6)
  const clusterColors = [
    { bg: 'bg-emerald-50 border-emerald-200 text-emerald-800', dot: '#10B981', name: 'Vert' },
    { bg: 'bg-blue-50 border-blue-200 text-blue-800', dot: '#3B82F6', name: 'Bleu' },
    { bg: 'bg-amber-50 border-amber-200 text-amber-800', dot: '#F59E0B', name: 'Orange' },
    { bg: 'bg-purple-50 border-purple-200 text-purple-800', dot: '#8B5CF6', name: 'Violet' },
    { bg: 'bg-rose-50 border-rose-200 text-rose-800', dot: '#F43F5E', name: 'Rose' },
    { bg: 'bg-cyan-50 border-cyan-200 text-cyan-800', dot: '#06B6D4', name: 'Cyan' },
  ];

  // Dimension scaling parameters for SVG Cluster Plot
  // X scale: Heures (0 to 25) -> Map to SVG Width (50 to 550)
  // Y scale: Note (0 to 20) -> Map to SVG Height (250 to 20)
  const svgWidth = 600;
  const svgHeight = 330;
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
    return svgHeight - paddingBottom - (n / 20) * yRange;
  };

  // Plot points mapped to SVG coordinates with assigned cluster colors
  const plotPoints = useMemo(() => {
    const subset = kmeansResult.clusters.slice(0, 250);
    return subset.map(s => {
      const clusterIdx = s.cluster ?? 0;
      return {
        student: s,
        cx: mapX(s.heuresTravail),
        cy: mapY(s.noteMoyenne),
        color: clusterColors[clusterIdx % clusterColors.length].dot
      };
    });
  }, [kmeansResult, students]);

  // Elbow line SVG parameters
  // X: K (1 to 6) -> map to width (40 to 240)
  // Y: Inertia (0 to maxInertia) -> map to height (150 to 10)
  const maxInertia = Math.max(...elbowData.map(e => e.inertia)) || 1;
  const mapElbowX = (kVal: number) => 40 + ((kVal - 1) / 5) * 200;
  const mapElbowY = (inertia: number) => 130 - (inertia / maxInertia) * 110;

  return (
    <div id="clustering-view" className="space-y-8 animate-fade-in">
      
      {/* View Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center justify-between gap-4 flex-col sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Clustering Non-Supervisé K-Means</h3>
            <p className="text-xs text-gray-500 font-sans">
              Segmentez automatiquement les élèves en groupes homogènes d'apprentissage sans étiquette préalable en croisant leurs résultats et leur temps de travail.
            </p>
          </div>
        </div>

        {/* Algorithm Settings Panel inside header */}
        <div className="bg-gray-50 p-2 rounded-lg border border-gray-200 flex items-center gap-3 w-full sm:w-auto shrink-0 shadow-inner">
          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700 cursor-pointer">
            <input
              id="checkbox-auto-k"
              type="checkbox"
              checked={autoSelectK}
              onChange={(e) => setAutoSelectK(e.target.checked)}
              className="accent-[#1E3A8A] h-4 w-4 rounded"
            />
            <span>Sélection Automatique de K</span>
          </label>
          
          {!autoSelectK && (
            <div className="flex items-center gap-1 border-l border-gray-200 pl-3">
              <span className="text-xs text-gray-500 font-medium">K =</span>
              <input
                id="input-manual-k"
                type="number"
                min="2"
                max="5"
                value={manualK}
                onChange={(e) => setManualK(Math.max(2, Math.min(5, parseInt(e.target.value) || 3)))}
                className="w-12 text-center text-xs font-bold font-mono border border-gray-200 rounded p-1 outline-none focus:border-blue-500 bg-white"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Elbow Method column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6 flex flex-col justify-between h-fit">
          <div className="space-y-1 border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-[#1E3A8A]" />
              Méthode du Coude (Elbow Curve)
            </h4>
            <p className="text-[11px] text-gray-400 font-sans">
              Analyse de l'Inertie intra-classe. La cassure indique le K optimal.
            </p>
          </div>

          {/* Elbow Line Chart SVG */}
          <div className="flex items-center justify-center p-2 bg-gray-50 rounded-lg border border-gray-200/40 relative">
            <svg className="w-64 h-40 font-mono text-[8px] font-bold" viewBox="0 0 280 150">
              {/* Axes lines */}
              <line x1="30" y1="10" x2="30" y2="130" stroke="#9CA3AF" strokeWidth="1.5" />
              <line x1="30" y1="130" x2="260" y2="130" stroke="#9CA3AF" strokeWidth="1.5" />

              {/* Y Axis Inertia markers */}
              <text x="25" y="15" textAnchor="end" fill="#9CA3AF">Inertie Max</text>
              <text x="25" y="130" textAnchor="end" fill="#9CA3AF">0</text>
              
              {/* X Axis K markers */}
              {elbowData.map(e => (
                <text key={e.k} x={mapElbowX(e.k)} y="142" textAnchor="middle" fill="#4B5563" className="font-sans font-bold">K={e.k}</text>
              ))}

              {/* Grid guide horizontal lines */}
              {Array.from({ length: 4 }).map((_, i) => {
                const yCoord = 130 - (i * 110) / 3;
                return (
                  <line key={i} x1="30" y1={yCoord} x2="260" y2={yCoord} stroke="#E5E7EB" strokeWidth="0.8" strokeDasharray="2 2" />
                );
              })}

              {/* Connecting path */}
              <path
                d={elbowData.map((e, idx) => `${idx === 0 ? 'M' : 'L'} ${mapElbowX(e.k)} ${mapElbowY(e.inertia)}`).join(' ')}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.5"
              />

              {/* Data dots */}
              {elbowData.map(e => {
                const isOptimal = e.k === optimalK;
                const isActive = e.k === activeK;
                return (
                  <circle
                    key={e.k}
                    cx={mapElbowX(e.k)}
                    cy={mapElbowY(e.inertia)}
                    r={isActive ? 6 : 3.5}
                    fill={isOptimal ? '#EF4444' : isActive ? '#1E3A8A' : '#3B82F6'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    className="cursor-pointer"
                  />
                );
              })}

              {/* Floating label for optimal K */}
              <g transform={`translate(${mapElbowX(optimalK) + 10}, ${mapElbowY(elbowData[optimalK - 1]?.inertia || 0) - 10})`}>
                <rect x="0" y="0" width="70" height="20" rx="3" fill="#EF4444" className="shadow" />
                <text x="35" y="13" textAnchor="middle" fill="#FFFFFF" className="font-sans font-extrabold text-[8px]">K Optimal = {optimalK}</text>
              </g>
            </svg>
          </div>

          <div className="bg-blue-50 p-4 border border-blue-200/50 rounded-lg text-xs text-[#1E3A8A] leading-relaxed font-sans space-y-2 shadow-inner">
            <div className="flex items-center gap-1.5 font-extrabold uppercase font-mono tracking-wider">
              <Cpu className="h-4 w-4 text-[#1E3A8A]" />
              <span>Verdict Algorithmique</span>
            </div>
            <p>
              La méthode du coude indique qu'à partir de <strong>K = {optimalK}</strong>, la diminution de l'inertie intra-classe s'atténue nettement (le "coude"). Découper en davantage de groupes n'apporterait pas de gain de séparation statistique pertinent.
            </p>
          </div>
        </div>

        {/* Cluster Plot column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Visualisation 2D des Clusters (Note vs. Heures)</h4>
              <p className="text-[11px] text-gray-400 font-sans">Chaque point représente un élève. Les croix représentent les centres de gravité (Centroïdes).</p>
            </div>
            <span className="text-[10px] bg-blue-100 text-[#1E3A8A] font-mono font-bold px-2.5 py-0.5 rounded-full">
              K = {activeK}
            </span>
          </div>

          {/* SVG Cluster scatter plot */}
          <div className="relative border border-gray-100 rounded-lg bg-gray-50/50 p-2 shadow-inner">
            <svg className="w-full h-auto max-w-full font-mono text-[9px] font-bold" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
              {/* Grid background y-axes */}
              {Array.from({ length: 5 }).map((_, i) => {
                const noteVal = i * 5;
                const yCoord = mapY(noteVal);
                return (
                  <g key={`cl-grid-y-${i}`} className="opacity-30">
                    <line x1={paddingLeft} y1={yCoord} x2={svgWidth - paddingRight} y2={yCoord} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="3 3" />
                    <text x={paddingLeft - 10} y={yCoord + 3} textAnchor="end" fill="#9CA3AF">{noteVal}/20</text>
                  </g>
                );
              })}

              {/* Grid background x-axes */}
              {Array.from({ length: 6 }).map((_, i) => {
                const heureVal = i * 5;
                const xCoord = mapX(heureVal);
                return (
                  <g key={`cl-grid-x-${i}`} className="opacity-30">
                    <line x1={xCoord} y1={paddingTop} x2={xCoord} y2={svgHeight - paddingBottom} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="3 3" />
                    <text x={xCoord} y={svgHeight - paddingBottom + 14} textAnchor="middle" fill="#9CA3AF">{heureVal}h</text>
                  </g>
                );
              })}

              {/* Axes labels */}
              <text x={svgWidth / 2} y={svgHeight - 10} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold">Heures de Travail Personnel</text>
              <text x={12} y={svgHeight / 2} textAnchor="middle" fill="#4B5563" className="font-sans text-[10px] font-bold transform -rotate-90 origin-center" style={{ transformBox: 'fill-box' }}>Note Moyenne (/20)</text>

              {/* Plot dots colored by cluster index */}
              {plotPoints.map(({ student, cx, cy, color }) => (
                <circle
                  key={student.id}
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  className="opacity-90 hover:opacity-100 hover:r-6 transition-all"
                />
              ))}

              {/* Centroids markers (crosses or big circles with outline) */}
              {kmeansResult.centroids.map((c, idx) => {
                const cx = mapX(c[1]); // hours
                const cy = mapY(c[0]); // note
                const color = clusterColors[idx % clusterColors.length].dot;
                return (
                  <g key={`centroid-${idx}`}>
                    {/* Pulsing visual halo around centroid */}
                    <circle cx={cx} cy={cy} r="14" fill="none" stroke={color} strokeWidth="2.5" className="opacity-40 animate-ping" style={{ transformOrigin: `${cx}px ${cy}px` }} />
                    <circle cx={cx} cy={cy} r="8" fill="#FFFFFF" stroke={color} strokeWidth="4" />
                    <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} stroke={color} strokeWidth="2.5" />
                    <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} stroke={color} strokeWidth="2.5" />
                    
                    {/* Centroid cluster number badge */}
                    <text x={cx + 10} y={cy - 10} fill="#111827" className="font-sans font-black text-[9px] bg-white px-1 shadow-sm rounded">C{idx}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* Cluster profiles cards */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-500" />
          Fiches d'Orientation de Profil (Fiches Clusters)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kmeansResult.info.map((info, idx) => {
            const styling = clusterColors[info.id % clusterColors.length];
            const pctSize = ((info.size / students.length) * 100).toFixed(1);
            return (
              <div key={info.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${styling.bg}`}>
                      C{info.id} : {styling.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-500">
                      {info.size} élèves ({pctSize}%)
                    </span>
                  </div>
                  <h5 className="font-extrabold text-gray-900 leading-snug">{info.label}</h5>
                  <p className="text-xs text-gray-500 leading-relaxed font-sans">{info.profile}</p>
                </div>

                {/* Centroid metrics indicators inside cluster card */}
                <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-[10px] font-mono">
                  <div className="bg-gray-50 p-2 rounded text-center border border-gray-200/50">
                    <p className="text-gray-400 font-bold uppercase">Note Centre</p>
                    <p className="text-sm font-extrabold text-[#1E3A8A]">{info.centerNote.toFixed(2)}/20</p>
                  </div>
                  <div className="bg-gray-50 p-2 rounded text-center border border-gray-200/50">
                    <p className="text-gray-400 font-bold uppercase">Travail Centre</p>
                    <p className="text-sm font-extrabold text-gray-800">{info.centerHeures.toFixed(1)} h/sem</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
