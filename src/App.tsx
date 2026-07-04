/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile, AppParameters, Student } from './types';
import { generateDataset } from './utils/dataGenerator';

// Components imports
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import HomeView from './components/HomeView';
import DataGeneratorView from './components/DataGeneratorView';
import DashboardView from './components/DashboardView';
import StatsView from './components/StatsView';
import CorrelationView from './components/CorrelationView';
import RegressionView from './components/RegressionView';
import ClusteringView from './components/ClusteringView';
import ClassificationView from './components/ClassificationView';
import ReportView from './components/ReportView';
import ParametersView from './components/ParametersView';
import AboutView from './components/AboutView';

export default function App() {
  // 1. Core Global State Configuration
  const [profile, setProfile] = useState<UserProfile>('Administrateur');
  const [currentView, setCurrentView] = useState<string>('accueil');
  const [parameters, setParameters] = useState<AppParameters>({
    seed: 22233,
    sampleSize: 300,
    noiseLevel: 1.5,
    decisionThreshold: 0.5,
    minWorkForSci: 12,
    minNoteForSci: 11
  });

  // 2. Student dataset state
  const [students, setStudents] = useState<Student[]>([]);

  // 3. Populate student data on mount & whenever parameters change
  useEffect(() => {
    const data = generateDataset(parameters);
    setStudents(data);
  }, [parameters]);

  // Handle manual/explicit trigger to regenerate
  const handleRegenerate = () => {
    const data = generateDataset(parameters);
    setStudents(data);
  };

  // 4. Secure profile switching routing rules
  const handleProfileChange = (newProfile: UserProfile) => {
    setProfile(newProfile);
    
    // Auto-redirect if switching to Proviseur while on an admin-restricted view
    if (newProfile === 'Proviseur') {
      const restrictedViews = ['generation', 'regression', 'parametres'];
      if (restrictedViews.includes(currentView)) {
        setCurrentView('accueil');
      }
    }
  };

  // 5. Breadcrumb / View Name resolver
  const currentViewName = useMemo(() => {
    switch (currentView) {
      case 'accueil': return 'Accueil / Orientation';
      case 'generation': return 'Génération de Données';
      case 'dashboard': return 'Tableau de Bord Décisionnel';
      case 'statistiques': return 'Analyse Descriptive Cohorte';
      case 'correlation': return 'Analyse Bivariée & Dispersion';
      case 'regression': return 'Modèle de Régression & Résidus';
      case 'clustering': return 'Clustering Non-Supervisé (K-Means)';
      case 'classification': return 'Classification Prédictive (Machine Learning)';
      case 'rapport': return 'Rapport Décisionnel Officiel';
      case 'parametres': return 'Configuration Globale & Seuils';
      case 'apropos': return 'Spécifications Techniques & UML';
      default: return 'Accueil';
    }
  }, [currentView]);

  return (
    <div id="edu-predict-app" className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden font-sans">
      
      {/* Navigation Sidebar */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        profile={profile} 
      />

      {/* Main Screen Layout */}
      <div id="main-content" className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Persistent Application Header */}
        <Header 
          profile={profile} 
          onProfileChange={handleProfileChange}
          currentViewName={currentViewName}
          totalStudents={students.length}
          seed={parameters.seed}
        />

        {/* Scrollable Workspace Container */}
        <main id="app-viewport" className="flex-1 overflow-y-auto p-8 bg-gray-50 print:bg-white print:p-0">
          
          {currentView === 'accueil' && (
            <HomeView 
              profile={profile} 
              onNavigate={setCurrentView} 
              totalStudents={students.length} 
            />
          )}

          {currentView === 'generation' && (
            <DataGeneratorView 
              profile={profile}
              parameters={parameters}
              onParametersChange={setParameters}
              students={students}
              onRegenerate={handleRegenerate}
            />
          )}

          {currentView === 'dashboard' && (
            <DashboardView 
              students={students} 
              onNavigate={setCurrentView}
              decisionThreshold={parameters.decisionThreshold}
            />
          )}

          {currentView === 'statistiques' && (
            <StatsView students={students} />
          )}

          {currentView === 'correlation' && (
            <CorrelationView students={students} />
          )}

          {currentView === 'regression' && (
            <RegressionView students={students} />
          )}

          {currentView === 'clustering' && (
            <ClusteringView students={students} />
          )}

          {currentView === 'classification' && (
            <ClassificationView 
              students={students} 
              decisionThreshold={parameters.decisionThreshold}
            />
          )}

          {currentView === 'rapport' && (
            <ReportView 
              students={students} 
              decisionThreshold={parameters.decisionThreshold}
            />
          )}

          {currentView === 'parametres' && (
            <ParametersView 
              profile={profile}
              parameters={parameters}
              onParametersChange={setParameters}
            />
          )}

          {currentView === 'apropos' && (
            <AboutView />
          )}

        </main>

      </div>
    </div>
  );
}
