/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, GraduationCap, Calendar, Settings2, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
  onProfileChange: (profile: UserProfile) => void;
  currentViewName: string;
  totalStudents: number;
  seed: number;
}

export default function Header({ 
  profile, 
  onProfileChange, 
  currentViewName, 
  totalStudents, 
  seed 
}: HeaderProps) {
  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header id="app-header" className="bg-white border-b border-gray-200 h-16 px-8 flex items-center justify-between shrink-0 shadow-sm print:hidden">
      {/* Current Page Title */}
      <div id="header-breadcrumbs" className="flex items-center gap-3">
        <GraduationCap className="h-6 w-6 text-[#1E3A8A]" />
        <div className="h-4 w-[1px] bg-gray-300" />
        <div>
          <span className="text-xs text-gray-400 font-mono font-medium">Lycée de l'Excellence • Décisionnel</span>
          <h2 className="text-base font-bold text-gray-800 tracking-tight leading-none">{currentViewName}</h2>
        </div>
      </div>

      {/* Stats Quick Badges & Profile Switcher */}
      <div id="header-actions" className="flex items-center gap-6">
        {/* Dataset Stats Summary Badge */}
        <div className="hidden lg:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-mono font-medium border border-gray-200 shadow-sm">
            <Users className="h-3.5 w-3.5 text-blue-600" />
            <span>N: {totalStudents} élèves</span>
          </div>
          <div className="flex items-center gap-1.5 bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-mono font-medium border border-gray-200 shadow-sm">
            <Settings2 className="h-3.5 w-3.5 text-amber-600" />
            <span>Seed: {seed}</span>
          </div>
        </div>

        {/* Calendar Badge */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 font-medium font-sans">
          <Calendar className="h-4 w-4 text-gray-400" />
          <span>{today}</span>
        </div>

        {/* Profile Switcher Controls */}
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg border border-gray-200 shadow-inner">
          <button
            id="profile-btn-admin"
            onClick={() => onProfileChange('Administrateur')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 ${
              profile === 'Administrateur'
                ? 'bg-[#1E3A8A] text-white shadow'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Administrateur</span>
          </button>
          <button
            id="profile-btn-prov"
            onClick={() => onProfileChange('Proviseur')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 ${
              profile === 'Proviseur'
                ? 'bg-[#10B981] text-white shadow'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Proviseur</span>
          </button>
        </div>
      </div>
    </header>
  );
}
