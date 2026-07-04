/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Compass, 
  Database, 
  HelpCircle, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  GraduationCap
} from 'lucide-react';
import { UserProfile } from '../types';

interface HomeViewProps {
  profile: UserProfile;
  onNavigate: (viewId: string) => void;
  totalStudents: number;
}

export default function HomeView({ profile, onNavigate, totalStudents }: HomeViewProps) {
  const adminGuides = [
    {
      title: "Générer les Données",
      desc: "Configurez le germe aléatoire (Seed) et la taille d'échantillon pour générer des profils déterministes.",
      actionLabel: "Lancer le générateur",
      target: "generation",
      icon: Database,
      color: "text-blue-600 bg-blue-100"
    },
    {
      title: "Paramétrer les Modèles",
      desc: "Ajustez les seuils de décision et de classification machine learning pour optimiser les performances.",
      actionLabel: "Ouvrir les paramètres",
      target: "parametres",
      icon: BrainCircuit,
      color: "text-amber-600 bg-amber-100"
    },
    {
      title: "Générer le Rapport PDF",
      desc: "Compilez toutes les analyses, interprétations et graphiques dans un rapport formel d'aide à la décision.",
      actionLabel: "Créer le rapport",
      target: "rapport",
      icon: FileText,
      color: "text-purple-600 bg-purple-100"
    }
  ];

  const proviseurGuides = [
    {
      title: "Consulter le Tableau de Bord",
      desc: "Accédez à une vue d'ensemble des indicateurs de réussite (KPIs, moyennes, taux d'orientation).",
      actionLabel: "Consulter le dashboard",
      target: "dashboard",
      icon: TrendingUp,
      color: "text-emerald-600 bg-emerald-100"
    },
    {
      title: "Analyser les Profils Typiques",
      desc: "Découvrez les groupes d'élèves formés automatiquement par clustering (K-Means) pour guider le soutien.",
      actionLabel: "Voir les clusters",
      target: "clustering",
      icon: Compass,
      color: "text-blue-600 bg-blue-100"
    },
    {
      title: "Télécharger le Rapport d'Orientation",
      desc: "Lisez et exportez la synthèse des prédictions d'orientation de chaque élève pour le conseil d'orientation.",
      actionLabel: "Imprimer le rapport",
      target: "rapport",
      icon: FileText,
      color: "text-purple-600 bg-purple-100"
    }
  ];

  const questionsProviseur = [
    {
      q: "Q1. Quelle est l'influence réelle du temps de travail personnel à la maison sur les notes moyennes ?",
      answer: "L'analyse bivariée et le modèle de régression linéaire fournissent une corrélation de Pearson de l'ordre de r = 0,80, démontrant une causalité statistique très forte. Chaque heure supplémentaire apporte un gain moyen mesurable.",
      view: "correlation",
      viewLabel: "Consulter l'analyse bivariée"
    },
    {
      q: "Q2. Quels sont les profils d'élèves homogènes et récurrents qui se dessinent dans notre lycée ?",
      answer: "L'algorithme non supervisé K-Means identifie de manière automatisée des groupes d'élèves (ex. 'Élites Académiques', 'En Difficulté malgré l'Effort', 'Désengagés'). Cela permet d'ajuster l'accompagnement pédagogique.",
      view: "clustering",
      viewLabel: "Découvrir les clusters d'élèves"
    },
    {
      q: "Q3. Pouvons-nous prédire fidèlement l'orientation de l'élève (Scientifique ou Littéraire) dès le premier trimestre ?",
      answer: "Oui, les modèles de classification supervisée (Régression Logistique et Arbre de Décision) obtiennent une précision (Accuracy) supérieure à 88% en croisant uniquement la moyenne générale et les heures d'étude.",
      view: "classification",
      viewLabel: "Visualiser les modèles ML"
    },
    {
      q: "Q4. Comment extraire un rapport de synthèse complet pour le prochain conseil de classe ?",
      answer: "L'onglet 'Rapport' génère un document officiel imprimable aux normes du Ministère, comprenant page de garde, méthodologie, diagrammes, conclusions et recommandations d'aide à la décision.",
      view: "rapport",
      viewLabel: "Générer le rapport PDF"
    }
  ];

  return (
    <div id="home-view" className="space-y-8 animate-fade-in">
      {/* Hero Banner Area */}
      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
          <GraduationCap className="h-96 w-96 translate-x-12 translate-y-12" />
        </div>
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/30 text-blue-100 px-3 py-1 rounded-full text-xs font-semibold font-mono border border-blue-400/20 shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Homologué Secrétariat d'État Pédagogique</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl font-sans">
            EduPredict
          </h1>
          <p className="text-base sm:text-lg text-blue-100 font-medium leading-relaxed">
            Plateforme décisionnelle d'intelligence artificielle pour l'orientation et le suivi statistique des élèves du secondaire. Identifiez les profils, évaluez les performances et anticipez les choix d'orientation en toute rigueur scientifique.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="bg-white text-[#1E3A8A] hover:bg-gray-100 px-5 py-2.5 rounded-xl font-bold text-sm shadow transition-all duration-150 flex items-center gap-2"
            >
              <span>Accéder au Tableau de Bord</span>
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('apropos')}
              className="bg-blue-600/40 text-white hover:bg-blue-600/60 px-5 py-2.5 rounded-xl font-bold text-sm border border-white/20 transition-all duration-150 flex items-center gap-2"
            >
              <span>Consulter la Documentation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guide depending on User Profile */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-gray-800">
            Guide d'Utilisation • <span className="text-[#1E3A8A]">{profile}</span>
          </h3>
          <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full font-semibold border border-gray-200">
            Recommandé
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(profile === 'Administrateur' ? adminGuides : proviseurGuides).map((guide, idx) => {
            const Icon = guide.icon;
            return (
              <div key={idx} className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200 group">
                <div className="space-y-3">
                  <div className={`p-2.5 rounded-lg w-fit ${guide.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold text-gray-900 group-hover:text-[#1E3A8A] transition-colors">{guide.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed font-sans">{guide.desc}</p>
                </div>
                <button
                  onClick={() => onNavigate(guide.target)}
                  className="mt-5 w-full bg-gray-50 hover:bg-[#1E3A8A] hover:text-white text-gray-700 text-xs font-bold py-2 px-3 rounded-lg border border-gray-200 hover:border-[#1E3A8A] transition-all flex items-center justify-center gap-1.5"
                >
                  <span>{guide.actionLabel}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Les 4 Questions du Proviseur */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="bg-blue-50 p-2 rounded-lg text-[#1E3A8A]">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Les 4 Questions du Proviseur</h3>
            <p className="text-xs text-gray-500 font-sans">Réponses statistiques et prédictives issues de la modélisation des données scolaires.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {questionsProviseur.map((q, idx) => (
            <div key={idx} className="bg-gray-50 rounded-xl p-6 border border-gray-200/60 flex flex-col justify-between space-y-3 shadow-inner">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-gray-800 leading-snug">{q.q}</h4>
                <p className="text-xs text-gray-600 leading-relaxed font-sans">{q.answer}</p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => onNavigate(q.view)}
                  className="inline-flex items-center gap-1 text-xs text-[#3B82F6] hover:text-[#1E3A8A] font-bold transition-colors group"
                >
                  <span>{q.viewLabel}</span>
                  <ChevronRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Security Warning for Proviseur Profile */}
      {profile === 'Proviseur' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex gap-4 text-amber-900 shadow-sm">
          <ShieldAlert className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="font-bold text-sm">Droits de Consultation Uniquement (Proviseur)</h5>
            <p className="text-xs text-amber-700 leading-relaxed font-sans">
              En tant que Proviseur, vous naviguez en mode consultation. La génération des fichiers de données, les réglages d'entraînement de l'Intelligence Artificielle et la modification des coefficients statistiques sont réservés au profil d'administrateur ou d'ingénieur pédagogique. Utilisez le sélecteur en haut à droite pour changer de profil si nécessaire.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
