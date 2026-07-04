/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Home, 
  Database, 
  LayoutDashboard, 
  BarChart3, 
  TrendingUp, 
  LineChart, 
  Compass, 
  BrainCircuit, 
  FileText, 
  Settings, 
  Info,
  Lock
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  profile: UserProfile;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  restricted: boolean; // true if admin-only
}

export default function Sidebar({ currentView, onViewChange, profile }: SidebarProps) {
  const menuItems: MenuItem[] = [
    { id: 'accueil', label: 'Accueil', icon: Home, restricted: false },
    { id: 'generation', label: 'Génération de Données', icon: Database, restricted: true },
    { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard, restricted: false },
    { id: 'statistiques', label: 'Analyse Descriptive', icon: BarChart3, restricted: false },
    { id: 'correlation', label: 'Analyse Bivariée', icon: TrendingUp, restricted: false },
    { id: 'regression', label: 'Modèle Régression', icon: LineChart, restricted: true },
    { id: 'clustering', label: 'Clustering (K-Means)', icon: Compass, restricted: false },
    { id: 'classification', label: 'Classification ML', icon: BrainCircuit, restricted: false },
    { id: 'rapport', label: 'Rapport d’Orientation', icon: FileText, restricted: false },
    { id: 'parametres', label: 'Configuration', icon: Settings, restricted: true },
    { id: 'apropos', label: 'Architecture & Doc', icon: Info, restricted: false },
  ];

  return (
    <aside id="sidebar-container" className="w-64 bg-[#1E3A8A] text-white flex flex-col shrink-0 min-h-screen border-r border-blue-900 shadow-xl print:hidden">
      {/* Brand Header */}
      <div id="sidebar-header" className="p-6 border-b border-blue-800 flex flex-col items-center gap-3">
        <div className="bg-white p-2 rounded-lg shadow-inner flex items-center justify-center">
          <BrainCircuit className="h-10 w-10 text-[#1E3A8A]" />
        </div>
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-wider uppercase font-sans">EduPredict</h1>
          <span className="text-xs text-blue-300 font-mono">v1.1.0 • Éducation Nationale</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav id="sidebar-nav" className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isLocked = item.restricted && profile === 'Proviseur';
          const isActive = currentView === item.id;
          const Icon = item.icon;

          return (
            <button
              id={`sidebar-item-${item.id}`}
              key={item.id}
              onClick={() => {
                if (!isLocked) {
                  onViewChange(item.id);
                }
              }}
              disabled={isLocked}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isLocked 
                  ? 'opacity-50 cursor-not-allowed hover:bg-transparent text-blue-300' 
                  : isActive
                    ? 'bg-[#3B82F6] text-white shadow-md font-semibold translate-x-1'
                    : 'text-blue-100 hover:bg-blue-800/60 hover:text-white hover:translate-x-0.5'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-blue-300'}`} />
                <span>{item.label}</span>
              </div>
              {isLocked && (
                <span className="bg-amber-600/30 p-1 rounded">
                  <Lock className="h-3.5 w-3.5 text-amber-300" />
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Session Footer */}
      <div id="sidebar-footer" className="p-4 bg-blue-950 border-t border-blue-900 flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm text-white border border-blue-400 uppercase">
            {profile[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{profile}</p>
            <p className="text-[10px] text-blue-400 font-mono truncate">Session Active</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
