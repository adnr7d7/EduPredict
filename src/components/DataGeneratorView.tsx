/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Download, 
  Search, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Sliders, 
  Check, 
  AlertCircle,
  HelpCircle,
  Lock,
  Sparkles
} from 'lucide-react';
import { Student, AppParameters, UserProfile } from '../types';
import { computeSeedFromName } from '../utils/dataGenerator';

interface DataGeneratorViewProps {
  profile: UserProfile;
  parameters: AppParameters;
  onParametersChange: (newParams: AppParameters) => void;
  students: Student[];
  onRegenerate: () => void;
}

export default function DataGeneratorView({ 
  profile, 
  parameters, 
  onParametersChange, 
  students, 
  onRegenerate 
}: DataGeneratorViewProps) {
  const isLocked = profile === 'Proviseur';
  
  // Local state for temporary inputs before clicking "Appliquer"
  const [localSeed, setLocalSeed] = useState(parameters.seed);
  const [localSize, setLocalSize] = useState(parameters.sampleSize);
  const [localNoise, setLocalNoise] = useState(parameters.noiseLevel);
  const [localThreshold, setLocalThreshold] = useState(parameters.decisionThreshold);
  const [groupLeaderName, setGroupLeaderName] = useState('');

  // Table Pagination & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [orientationFilter, setOrientationFilter] = useState<'All' | 'Scientifique' | 'Littéraire'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Handle parameter form submission
  const handleApplyParameters = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    onParametersChange({
      ...parameters,
      seed: localSeed,
      sampleSize: localSize,
      noiseLevel: localNoise,
      decisionThreshold: localThreshold
    });
    setCurrentPage(1); // Reset to first page
  };

  const handleResetParameters = () => {
    if (isLocked) return;
    setLocalSeed(42);
    setLocalSize(300);
    setLocalNoise(0.55);
    setLocalThreshold(0.5);
    onParametersChange({
      seed: 42,
      sampleSize: 300,
      noiseLevel: 0.55,
      decisionThreshold: 0.5,
      minWorkForSci: 12,
      minNoteForSci: 11
    });
    setCurrentPage(1);
  };

  // Filter and search logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = 
        student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.prenom.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesOrientation = 
        orientationFilter === 'All' || 
        student.orientationReelle === orientationFilter;

      return matchesSearch && matchesOrientation;
    });
  }, [students, searchQuery, orientationFilter]);

  // Paginated students
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStudents, currentPage]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;

  // CSV Export Trigger
  const handleExportCSV = () => {
    if (students.length === 0) return;

    // Build CSV Content
    const headers = ['ID', 'Nom', 'Prenom', 'NoteMoyenne', 'HeuresTravailPerso', 'Assiduite_Pct', 'Participation_Pct', 'OrientationReelle'];
    const rows = students.map(s => [
      s.id,
      s.nom,
      s.prenom,
      s.noteMoyenne,
      s.heuresTravail,
      s.assiduite,
      s.participation,
      s.orientationReelle
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EduPredict_Eleves_Seed_${parameters.seed}_N_${students.length}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="data-generator-view" className="space-y-8 animate-fade-in">
      {/* Overview Block */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Database className="h-5 w-5 text-[#1E3A8A]" />
            Générateur de Données Déterministe
          </h3>
          <p className="text-xs text-gray-500 font-sans">
            Créez un ensemble d'élèves synthétiques réalistes en contrôlant le seed aléatoire pour garantir la reproductibilité absolue des calculs scientifiques.
          </p>
        </div>
        <button
          id="export-csv-btn"
          onClick={handleExportCSV}
          disabled={students.length === 0}
          className="bg-[#10B981] hover:bg-[#0D9488] disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow transition-all shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Exporter en CSV ({students.length} élèves)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Parameters Column */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm h-fit space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h4 className="font-bold text-gray-900 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#1E3A8A]" />
              Paramètres du Dataset
            </h4>
            {isLocked && (
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 font-mono">
                <Lock className="h-3 w-3" /> Lecture Seule
              </span>
            )}
          </div>

          <form onSubmit={handleApplyParameters} className="space-y-5">
            {/* Convertisseur de Nom en Graine */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                <Sparkles className="h-4 w-4 text-blue-600 animate-pulse" />
                <span>Générateur de Graine Ministériel</span>
              </div>
              <p className="text-[11px] text-gray-500 leading-normal font-sans">
                Saisissez le nom complet de votre chef de groupe (ex: <code>AVOCAT BEURRE Pierre Le Boulange</code>) pour dériver automatiquement la graine numérique exigée par le sujet.
              </p>
              <input
                id="group-leader-input"
                type="text"
                disabled={isLocked}
                placeholder="Ex: AVOCAT BEURRE PIERRE"
                value={groupLeaderName}
                onChange={(e) => {
                  const val = e.target.value;
                  setGroupLeaderName(val);
                  if (val.trim()) {
                    const derivedSeed = computeSeedFromName(val);
                    setLocalSeed(derivedSeed);
                  }
                }}
                className="w-full bg-white border border-gray-200 focus:border-blue-500 text-xs rounded-lg px-2.5 py-1.5 outline-none font-medium transition-all"
              />
              {groupLeaderName.trim() && (
                <div className="text-[10px] space-y-0.5 border-t border-blue-100/50 pt-2 font-mono">
                  <div className="text-gray-500">Chaîne nettoyée : <span className="font-bold text-gray-700">{groupLeaderName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '')}</span></div>
                  <div className="text-gray-500">Graine calculée : <span className="font-bold text-blue-700">{computeSeedFromName(groupLeaderName)}</span></div>
                </div>
              )}
            </div>

            {/* Seed parameter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                <span>Germe Aléatoire (Seed)</span>
                <span className="text-xs text-gray-400 font-mono">Détermine le caractère reproductible</span>
              </label>
              <input
                id="input-param-seed"
                type="number"
                disabled={isLocked}
                value={localSeed}
                onChange={(e) => setLocalSeed(parseInt(e.target.value) || 0)}
                className="w-full bg-gray-50 disabled:bg-gray-100 border border-gray-200 focus:border-blue-500 focus:bg-white text-sm font-semibold rounded-lg px-3 py-2 outline-none font-mono transition-all"
              />
            </div>

            {/* Sample size parameter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Taille d'Échantillon (N)</span>
                <span className="text-[#1E3A8A] font-mono">{localSize} élèves</span>
              </div>
              <input
                id="input-param-size"
                type="range"
                min="200"
                max="500"
                step="10"
                disabled={isLocked}
                value={localSize}
                onChange={(e) => setLocalSize(parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>Min: 200</span>
                <span>Max: 500</span>
              </div>
            </div>

            {/* Noise parameter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Niveau de Variance (Bruit de Note)</span>
                <span className="text-amber-600 font-mono">±{localNoise.toFixed(2)} pts</span>
              </div>
              <input
                id="input-param-noise"
                type="range"
                min="0.1"
                max="2.5"
                step="0.05"
                disabled={isLocked}
                value={localNoise}
                onChange={(e) => setLocalNoise(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>Précis: 0.1</span>
                <span>Chaotique: 2.5</span>
              </div>
            </div>

            {/* Decision boundary threshold */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Seuil d'Orientation Scientifique</span>
                <span className="text-[#3B82F6] font-mono">{(localThreshold * 100).toFixed(0)}%</span>
              </div>
              <input
                id="input-param-threshold"
                type="range"
                min="0.2"
                max="0.8"
                step="0.05"
                disabled={isLocked}
                value={localThreshold}
                onChange={(e) => setLocalThreshold(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1E3A8A] disabled:opacity-50"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>Sévère (Littéraire dominant): 0.8</span>
                <span>Souple (Scientifique dominant): 0.2</span>
              </div>
            </div>

            {/* Action Buttons */}
            {!isLocked && (
              <div className="flex gap-3 pt-2">
                <button
                  id="reset-params-btn"
                  type="button"
                  onClick={handleResetParameters}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-3 py-2.5 rounded-lg border border-gray-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Réinitialiser</span>
                </button>
                <button
                  id="apply-params-btn"
                  type="submit"
                  className="flex-1 bg-[#1E3A8A] hover:bg-blue-800 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>Générer le Dataset</span>
                </button>
              </div>
            )}
          </form>

          {/* Model Relation Note Box */}
          <div className="bg-blue-50 border border-blue-200/60 rounded-lg p-4 space-y-2 text-xs text-blue-900 leading-relaxed font-sans">
            <div className="flex items-center gap-2 font-bold">
              <AlertCircle className="h-4 w-4 text-[#1E3A8A] shrink-0" />
              <span>Modélisation Réaliste</span>
            </div>
            <p>
              Les élèves sont générés avec des notes liées à leur temps de travail à l'aide d'une <strong>distribution aléatoire normale de Box-Muller</strong>. La probabilité d'orientation suit un modèle de probabilité logistique, assurant des données de haute qualité pour la modélisation statistique.
            </p>
          </div>
        </div>

        {/* Generated Data Table Column */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Table Filters Header */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
              <h4 className="font-bold text-gray-900">
                Liste des Élèves Générés <span className="text-gray-400 font-mono text-xs font-medium">({filteredStudents.length} filtrés)</span>
              </h4>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Search field */}
                <div className="relative">
                  <input
                    id="table-search-input"
                    type="text"
                    placeholder="Rechercher (Nom, ID...)"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="bg-gray-50 border border-gray-200 focus:border-blue-500 focus:bg-white text-xs rounded-lg pl-8 pr-3 py-2 w-44 outline-none font-medium transition-all"
                  />
                  <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>

                {/* Filter dropdown */}
                <select
                  id="table-filter-orientation"
                  value={orientationFilter}
                  onChange={(e) => {
                    setOrientationFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="bg-gray-50 border border-gray-200 text-xs rounded-lg px-2 py-2 outline-none font-medium text-gray-700 focus:border-blue-500"
                >
                  <option value="All">Toutes les orientations</option>
                  <option value="Scientifique">Scientifique (Sci)</option>
                  <option value="Littéraire">Littéraire (Lit)</option>
                </select>
              </div>
            </div>

            {/* Table layout */}
            <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
              <table className="min-w-full divide-y divide-gray-200 text-left text-xs text-gray-600">
                <thead className="bg-gray-50 font-bold text-gray-700 uppercase font-mono tracking-wider text-[10px]">
                  <tr>
                    <th scope="col" className="px-4 py-3">ID Éleve</th>
                    <th scope="col" className="px-4 py-3">Nom Complet</th>
                    <th scope="col" className="px-4 py-3 text-center">Note Moyenne (/20)</th>
                    <th scope="col" className="px-4 py-3 text-center">Travail Perso (h/sem)</th>
                    <th scope="col" className="px-4 py-3 text-center">Assiduité</th>
                    <th scope="col" className="px-4 py-3 text-center">Orientation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white font-medium">
                  {paginatedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-400 font-sans">
                        Aucun élève ne correspond à votre recherche.
                      </td>
                    </tr>
                  ) : (
                    paginatedStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-blue-700">{student.id}</td>
                        <td className="px-4 py-3 font-semibold text-gray-800">{student.nom} {student.prenom}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded font-bold font-mono ${
                            student.noteMoyenne >= 14 ? 'text-emerald-700 bg-emerald-100/60' :
                            student.noteMoyenne >= 10 ? 'text-blue-700 bg-blue-100/60' :
                            'text-rose-700 bg-rose-100/60'
                          }`}>
                            {student.noteMoyenne.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-mono font-semibold text-gray-700">
                          {student.heuresTravail} h
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold text-gray-500">
                            <div className="w-12 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${student.assiduite >= 90 ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`} 
                                style={{ width: `${student.assiduite}%` }}
                              />
                            </div>
                            <span>{student.assiduite}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            student.orientationReelle === 'Scientifique' 
                              ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                            {student.orientationReelle}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table Pagination Controls */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
            <span className="text-xs text-gray-500 font-sans">
              Affichage de {filteredStudents.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredStudents.length)} sur {filteredStudents.length} élèves
            </span>
            <div className="flex items-center gap-2">
              <button
                id="pagination-prev"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white text-gray-600 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-mono font-bold text-gray-700">
                Page {currentPage} sur {totalPages}
              </span>
              <button
                id="pagination-next"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white text-gray-600 transition-all cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
