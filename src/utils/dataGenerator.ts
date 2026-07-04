/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, AppParameters } from '../types';

// Linear Congruential Generator for reproducible PRNG
export class SeedRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  // Returns [0, 1)
  next(): number {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Returns [min, max]
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  // Returns [min, max] integer
  intRange(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  // Pick from array
  pick<T>(arr: T[]): T {
    return arr[this.intRange(0, arr.length - 1)];
  }

  // Box-Muller transform for normal distribution
  normal(mean: number, stdDev: number): number {
    const u1 = this.next() || 0.0001; // Avoid 0
    const u2 = this.next() || 0.0001;
    const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
    return mean + stdDev * randStdNormal;
  }
}

const PRENOMS_MASCULINS = [
  'Arthur', 'Benjamin', 'Cédric', 'David', 'Emmanuel', 'Fabrice', 'Guillaume', 'Hugo', 'Ismaël', 'Jean',
  'Kevin', 'Lucas', 'Marc', 'Nicolas', 'Olivier', 'Patrick', 'Quentin', 'Romain', 'Samuel', 'Thomas',
  'Yann', 'Zacharie', 'Amadou', 'Koffi', 'Moussa', 'Ousmane', 'Cheikh', 'Ibrahim', 'Abdoulaye', 'Kader',
  'Cyrille', 'Dimitri', 'Éric', 'Gilles', 'Hervé', 'Lionel', 'Stéphane', 'Thierry', 'Valentin', 'Xavier'
];

const PRENOMS_FEMININS = [
  'Alice', 'Béatrice', 'Chloé', 'Delphine', 'Élodie', 'Florence', 'Gabrielle', 'Hélène', 'Inès', 'Julie',
  'Karine', 'Laure', 'Marie', 'Nathalie', 'Olivia', 'Pauline', 'Sarah', 'Tania', 'Vanessa', 'Zoé',
  'Fatou', 'Mariama', 'Aminata', 'Awa', 'Khady', 'Rama', 'Sia', 'Binta', 'Yasmine', 'Sonia',
  'Amélie', 'Céline', 'Émilie', 'Jeanne', 'Léa', 'Manon', 'Mathilde', 'Noémie', 'Sandrine', 'Sophie'
];

const NOMS_FAMILLE = [
  'Dupont', 'Dubois', 'Martin', 'Moreau', 'Laurent', 'Simon', 'Michel', 'Garcia', 'Thomas', 'Robert',
  'Diallo', 'Diop', 'Sow', 'Ndiaye', 'Traoré', 'Koné', 'Coulibaly', 'Keita', 'Ouédraogo', 'Mensah',
  'Koffi', 'Bamba', 'Touré', 'Sangaré', 'Sylla', 'Fofana', 'Kamara', 'Cissé', 'Sidibé', 'Gaye',
  'Leroy', 'Roux', 'David', 'Bertrand', 'Fournier', 'Girard', 'Bonnet', 'Mercier', 'Guerin', 'Boyer'
];

export function computeSeedFromName(name: string): number {
  const sanitized = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .toUpperCase()
    .replace(/[^A-Z]/g, ''); // remove spaces and non-letters

  if (!sanitized) return 42;

  // Simple polynomial rolling hash to get a consistent positive integer
  let hash = 0;
  for (let i = 0; i < sanitized.length; i++) {
    hash = (hash * 31 + sanitized.charCodeAt(i)) % 1000000;
  }
  return hash;
}

export function generateDataset(params: AppParameters): Student[] {
  const rng = new SeedRandom(params.seed);
  const students: Student[] = [];

  for (let i = 0; i < params.sampleSize; i++) {
    const isFemale = rng.next() > 0.5;
    const prenom = isFemale ? rng.pick(PRENOMS_FEMININS) : rng.pick(PRENOMS_MASCULINS);
    const nom = rng.pick(NOMS_FAMILLE);

    // Heures de travail personnel (weekly): average around 10 hours, standard dev 4.5. Range: 2 to 24.
    let heuresTravail = Math.round(rng.normal(11, 4.5));
    heuresTravail = Math.max(2, Math.min(24, heuresTravail));

    // Assiduité: 75% to 100%, linked positively with study hours
    let assiduite = Math.round(rng.normal(88 + heuresTravail * 0.4, 6));
    assiduite = Math.max(70, Math.min(100, assiduite));

    // Participation: 30% to 100%, linked with hours and random traits
    let participation = Math.round(rng.normal(50 + (heuresTravail * 1.5) + (assiduite - 85) * 0.5, 10));
    participation = Math.max(30, Math.min(100, participation));

    // Note moyenne (0-20): baseline is 5, improves with hours of work and participation
    // noteMoyenne = baseline + (hours * coef) + (participation * coef) + noise
    const noise = rng.normal(0, params.noiseLevel);
    let noteMoyenne = 5.0 + (heuresTravail * 0.55) + ((participation - 30) * 0.05) + ((assiduite - 70) * 0.05) + noise;
    
    // Cap at [2.5, 19.5] to look realistic
    noteMoyenne = Math.max(2.5, Math.min(19.5, noteMoyenne));
    noteMoyenne = Math.round(noteMoyenne * 100) / 100; // 2 decimal places

    // Real orientation assignment: dependent on noteMoyenne and heuresTravail
    // Probability of Scientific orientation = Sigmoid( z )
    // z = alpha + beta1 * noteMoyenne + beta2 * heuresTravail
    const z = -4.5 + (0.28 * noteMoyenne) + (0.22 * heuresTravail) + rng.normal(0, 0.4);
    const pSci = 1 / (1 + Math.exp(-z));
    
    // We can also influence it directly with thresholds for a clearer decision boundary
    const orientationReelle = pSci >= params.decisionThreshold ? 'Scientifique' : 'Littéraire';

    students.push({
      id: `EL${(i + 1).toString().padStart(4, '0')}`,
      nom,
      prenom,
      noteMoyenne,
      heuresTravail,
      assiduite,
      participation,
      orientationReelle
    });
  }

  return students;
}
