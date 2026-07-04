/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserProfile = 'Administrateur' | 'Proviseur';

export interface Student {
  id: string;
  nom: string;
  prenom: string;
  noteMoyenne: number; // 0-20
  heuresTravail: number; // weekly hours
  assiduite: number; // percentage (0-100)
  participation: number; // score (0-100)
  orientationReelle: 'Scientifique' | 'Littéraire';
  orientationPrediteLR?: 'Scientifique' | 'Littéraire';
  orientationPrediteDT?: 'Scientifique' | 'Littéraire';
  cluster?: number;
}

export interface DescriptiveStats {
  mean: number;
  median: number;
  mode: number;
  variance: number;
  stdDev: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
}

export interface BivariateStats {
  correlation: number;
  covariance: number;
  r2: number;
  slope: number;
  intercept: number;
  equation: string;
  interpretation: string;
}

export interface ClusterInfo {
  id: number;
  size: number;
  centerNote: number;
  centerHeures: number;
  label: string;
  profile: string;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confusionMatrix: [[number, number], [number, number]]; // [[TN, FP], [FN, TP]] where Negative is Littéraire, Positive is Scientifique
  featureImportance: { name: string; value: number }[];
}

export interface AppParameters {
  seed: number;
  sampleSize: number;
  noiseLevel: number;
  decisionThreshold: number;
  minWorkForSci: number; // hours threshold used in classification parameterization
  minNoteForSci: number; // note threshold
}
