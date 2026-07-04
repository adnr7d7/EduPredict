/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, Lock, Check, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import { AppParameters, UserProfile } from '../types';

interface ParametersViewProps {
  profile: UserProfile;
  parameters: AppParameters;
  onParametersChange: (newParams: AppParameters) => void;
}

export default function ParametersView({ profile, parameters, onParametersChange }: ParametersViewProps) {
  const isLocked = profile === 'Proviseur';

  // Local state for model thresholds
  const [localThreshold, setLocalThreshold] = useState(parameters.decisionThreshold);
  const [localMinWork, setLocalMinWork] = useState(parameters.minWorkForSci);
  const [localMinNote, setLocalMinNote] = useState(parameters.minNoteForSci);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    onParametersChange({
      ...parameters,
      decisionThreshold: localThreshold,
      minWorkForSci: localMinWork,
      minNoteForSci: localMinNote
    });
  };

  const handleReset = () => {
    if (isLocked) return;
    setLocalThreshold(0.5);
    setLocalMinWork(12);
    setLocalMinNote(11);
    
    onParametersChange({
      ...parameters,
      decisionThreshold: 0.5,
      minWorkForSci: 12,
      minNoteForSci: 11
    });
  };

  return (
    <div id="parameters-view" className="space-y-8 animate-fade-in">
      
      {/* View Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center justify-between gap-4 flex-col sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-lg text-[#1E3A8A]">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Configuration Globale & Seuils Décisionnels</h3>
            <p className="text-xs text-gray-500 font-sans">
              Configurez les paramètres intrinsèques du moteur analytique d'orientation et ajustez les frontières mathématiques d'aide à l'orientation.
            </p>
          </div>
        </div>

        {isLocked && (
          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 font-mono border border-amber-200">
            <Lock className="h-3.5 w-3.5" /> Lecture Seule (Proviseur)
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sliders panel column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm h-fit space-y-6 lg:col-span-2">
          <div className="border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 text-sm">Ajustement des Seuils d'Orientation</h4>
            <p className="text-[11px] text-gray-400 font-sans">Ces seuils influencent la labellisation automatique et les calculs de classification.</p>
          </div>

          <form onSubmit={handleApply} className="space-y-6">
            
            {/* Seuil 1: Classification Prob Logistique */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Seuil de Probabilité Logistique (Scientifique)</span>
                <span className="text-blue-600 font-mono">{(localThreshold * 100).toFixed(0)}%</span>
              </div>
              <input
                id="param-slider-threshold"
                type="range"
                min="0.2"
                max="0.8"
                step="0.05"
                disabled={isLocked}
                value={localThreshold}
                onChange={(e) => setLocalThreshold(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <p className="text-[10px] text-gray-400 font-sans font-medium">Un seuil de 50% signifie qu'un élève ayant plus de 50% de chances calculées d'aimer les sciences sera classé en filière Scientifique.</p>
            </div>

            {/* Seuil 2: Min hours of work */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Seuil d'Heures de Travail Recommandé (h/sem)</span>
                <span className="text-gray-900 font-mono">{localMinWork} h/semaine</span>
              </div>
              <input
                id="param-slider-minwork"
                type="range"
                min="6"
                max="18"
                step="1"
                disabled={isLocked}
                value={localMinWork}
                onChange={(e) => setLocalMinWork(parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <p className="text-[10px] text-gray-400 font-sans font-medium">Nombre minimal d'heures d'étude jugé nécessaire pour prétendre à une filière scientifique générale exigeante.</p>
            </div>

            {/* Seuil 3: Min note for Sci */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Note Moyenne Minimale Requise (/20)</span>
                <span className="text-emerald-600 font-mono">{localMinNote.toFixed(1)}/20</span>
              </div>
              <input
                id="param-slider-minnote"
                type="range"
                min="8"
                max="15"
                step="0.5"
                disabled={isLocked}
                value={localMinNote}
                onChange={(e) => setLocalMinNote(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <p className="text-[10px] text-gray-400 font-sans font-medium">Seuil de réussite académique (GPA) en dessous duquel l'orientation scientifique est déconseillée d'un point de vue statistique.</p>
            </div>

            {/* Buttons */}
            {!isLocked && (
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  id="param-btn-reset"
                  type="button"
                  onClick={handleReset}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-lg border border-gray-200 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Réinitialiser</span>
                </button>
                <button
                  id="param-btn-apply"
                  type="submit"
                  className="bg-[#1E3A8A] hover:bg-blue-800 text-white text-xs font-bold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>Enregistrer les Seuils</span>
                </button>
              </div>
            )}

          </form>
        </div>

        {/* Explain panel side column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4 font-sans">
            <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Impact sur les Décisions
            </h4>
            
            <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <p>Modifier ces seuils affecte directement la sensibilité de l'algorithme d'aide à la décision :</p>
              
              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-[#1E3A8A] space-y-1 shadow-inner">
                <p className="font-bold">Sensibilité Scientifique :</p>
                <p className="text-[11px]">Un seuil de probabilité bas (ex. 30%) orientera davantage d'élèves en filière scientifique, même s'ils ont des résultats plus modestes.</p>
              </div>

              <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-100 text-amber-900 space-y-1 shadow-inner">
                <p className="font-bold">Sévérité Académique :</p>
                <p className="text-[11px]">Augmenter le seuil de note minimale requise à 13/20 limitera l'accès scientifique aux profils d'élites, évitant les risques d'échec ultérieur.</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs text-gray-500 leading-relaxed flex gap-2 font-sans">
            <AlertCircle className="h-5 w-5 text-gray-400 shrink-0 mt-0.5" />
            <p>Ces seuils sont des outils théoriques d'orientation. La décision finale reste souveraine au Conseil des Professeurs.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
