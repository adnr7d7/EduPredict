/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, DescriptiveStats, BivariateStats, ClusterInfo, ModelMetrics } from '../types';

// ==========================================
// 1. DESCRIPTIVE STATISTICS
// ==========================================
export function calculateDescriptiveStats(values: number[]): DescriptiveStats {
  const n = values.length;
  if (n === 0) {
    return { mean: 0, median: 0, mode: 0, variance: 0, stdDev: 0, min: 0, max: 0, q1: 0, q3: 0, iqr: 0 };
  }

  // Mean
  const sum = values.reduce((acc, val) => acc + val, 0);
  const mean = sum / n;

  // Sorted values for median and quartiles
  const sorted = [...values].sort((a, b) => a - b);

  // Median
  let median: number;
  if (n % 2 === 0) {
    median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  } else {
    median = sorted[Math.floor(n / 2)];
  }

  // Mode (rounded to nearest 0.5 to find meaningful modes in continuous grades)
  const frequencies: { [key: string]: number } = {};
  let maxFreq = 0;
  let mode = sorted[0];
  
  sorted.forEach(val => {
    const key = (Math.round(val * 2) / 2).toFixed(1); // round to nearest 0.5
    frequencies[key] = (frequencies[key] || 0) + 1;
    if (frequencies[key] > maxFreq) {
      maxFreq = frequencies[key];
      mode = parseFloat(key);
    }
  });

  // Variance & StdDev (sample variance n - 1)
  const sqDiffSum = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
  const variance = n > 1 ? sqDiffSum / (n - 1) : 0;
  const stdDev = Math.sqrt(variance);

  const min = sorted[0];
  const max = sorted[n - 1];

  // Quartiles (Tukey/Standard Method)
  const getPercentile = (p: number): number => {
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    } else {
      return sorted[base];
    }
  };

  const q1 = getPercentile(0.25);
  const q3 = getPercentile(0.75);
  const iqr = q3 - q1;

  return {
    mean: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    mode: Math.round(mode * 100) / 100,
    variance: Math.round(variance * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    q1: Math.round(q1 * 100) / 100,
    q3: Math.round(q3 * 100) / 100,
    iqr: Math.round(iqr * 100) / 100
  };
}

// ==========================================
// 2. BIVARIATE STATISTICS & LINEAR REGRESSION
// ==========================================
export function calculateBivariateStats(notes: number[], heures: number[]): BivariateStats {
  const n = notes.length;
  if (n === 0) {
    return { correlation: 0, covariance: 0, r2: 0, slope: 0, intercept: 0, equation: '', interpretation: '' };
  }

  const meanNotes = notes.reduce((acc, v) => acc + v, 0) / n;
  const meanHeures = heures.reduce((acc, v) => acc + v, 0) / n;

  // Covariance & Pearson Correlation
  let covSum = 0;
  let varNotesSum = 0;
  let varHeuresSum = 0;

  for (let i = 0; i < n; i++) {
    const diffN = notes[i] - meanNotes;
    const diffH = heures[i] - meanHeures;
    covSum += diffN * diffH;
    varNotesSum += diffN * diffN;
    varHeuresSum += diffH * diffH;
  }

  // Sample covariance (n - 1)
  const covariance = n > 1 ? covSum / (n - 1) : 0;
  const varNotes = n > 1 ? varNotesSum / (n - 1) : 0;
  const varHeures = n > 1 ? varHeuresSum / (n - 1) : 0;

  const stdNotes = Math.sqrt(varNotes);
  const stdHeures = Math.sqrt(varHeures);

  const correlation = (stdNotes > 0 && stdHeures > 0) ? covariance / (stdNotes * stdHeures) : 0;

  // Linear regression: y = slope * x + intercept
  // x = heures, y = notes
  const slope = varHeures > 0 ? covariance / varHeures : 0;
  const intercept = meanNotes - slope * meanHeures;

  // R2 calculation
  let totalSS = 0;
  let residualSS = 0;
  for (let i = 0; i < n; i++) {
    const predicted = slope * heures[i] + intercept;
    totalSS += Math.pow(notes[i] - meanNotes, 2);
    residualSS += Math.pow(notes[i] - predicted, 2);
  }
  const r2 = totalSS > 0 ? 1 - (residualSS / totalSS) : 0;

  const slopeStr = slope >= 0 ? `+ ${slope.toFixed(3)}` : `- ${Math.abs(slope).toFixed(3)}`;
  const equation = `Note Moyenne = ${intercept.toFixed(2)} ${slopeStr} * (Heures de Travail)`;

  // Generate automated pedagogic interpretation
  let interpretation = '';
  const absCorr = Math.abs(correlation);
  if (absCorr > 0.7) {
    interpretation = `Il existe une corrélation positive très forte (r = ${correlation.toFixed(2)}) entre les heures de travail personnel et la note moyenne des élèves. Cela signifie que l'investissement horaire à la maison est un prédicteur extrêmement fiable et robuste de la réussite scolaire. Un coefficient R² de ${(r2 * 100).toFixed(1)}% indique que la majeure partie de la variance des notes s'explique directement par le temps d'étude autonome de l'élève.`;
  } else if (absCorr > 0.5) {
    interpretation = `On observe une corrélation positive modérée à forte (r = ${correlation.toFixed(2)}) entre le temps de travail et la moyenne des notes. Le modèle linéaire suggère une tendance claire : chaque heure supplémentaire de travail personnel hebdomadaire apporte en moyenne un gain de ${slope.toFixed(2)} point sur la moyenne générale. Le R² montre que ${(r2 * 100).toFixed(1)}% des notes sont expliquées par ce facteur horaire.`;
  } else if (absCorr > 0.3) {
    interpretation = `Il y a une corrélation positive faible (r = ${correlation.toFixed(2)}). Bien que travailler plus soit statistiquement associé à de meilleures notes, d'autres facteurs majeurs (comme la participation en classe, l'assiduité ou les acquis initiaux) influencent fortement la moyenne générale.`;
  } else {
    interpretation = `La corrélation est négligeable ou inexistante (r = ${correlation.toFixed(2)}). Dans ce jeu de données particulier, le nombre d'heures déclarées de travail personnel n'apparaît pas comme un facteur structurant de la note finale.`;
  }

  return {
    correlation: Math.round(correlation * 100) / 100,
    covariance: Math.round(covariance * 100) / 100,
    r2: Math.round(r2 * 100) / 100,
    slope: Math.round(slope * 1000) / 1000,
    intercept: Math.round(intercept * 100) / 100,
    equation,
    interpretation
  };
}

// ==========================================
// 3. K-MEANS CLUSTERING (UNSUPERVISED)
// ==========================================
interface NormalizedPoint {
  index: number;
  x: number; // normalized note
  y: number; // normalized hours
}

export function runKMeans(
  students: Student[],
  k: number
): { clusters: Student[]; centroids: [number, number][]; inertia: number; info: ClusterInfo[] } {
  const n = students.length;
  if (n === 0) {
    return { clusters: [], centroids: [], inertia: 0, info: [] };
  }

  // 1. Min-Max normalization parameters for noteMoyenne and heuresTravail
  const notes = students.map(s => s.noteMoyenne);
  const heures = students.map(s => s.heuresTravail);
  const minNote = Math.min(...notes);
  const maxNote = Math.max(...notes);
  const minHeure = Math.min(...heures);
  const maxHeure = Math.max(...heures);

  const rangeNote = maxNote - minNote || 1;
  const rangeHeure = maxHeure - minHeure || 1;

  const points: NormalizedPoint[] = students.map((s, idx) => ({
    index: idx,
    x: (s.noteMoyenne - minNote) / rangeNote,
    y: (s.heuresTravail - minHeure) / rangeHeure
  }));

  // 2. Deterministic K-Means initialization (spaced out or using K-Means++)
  // Since we want deterministic behavior, let's select initial centroids systematically
  const centroids: { x: number; y: number }[] = [];
  for (let i = 0; i < k; i++) {
    // Systematic spacing based on points list
    const pIdx = Math.floor((i * n) / k);
    centroids.push({ x: points[pIdx].x, y: points[pIdx].y });
  }

  let assignments = new Array(n).fill(-1);
  let changed = true;
  let iterations = 0;
  const maxIterations = 100;

  while (changed && iterations < maxIterations) {
    changed = false;
    iterations++;

    // Assignment step
    for (let i = 0; i < n; i++) {
      const p = points[i];
      let minDist = Infinity;
      let bestCentroid = -1;

      for (let j = 0; j < k; j++) {
        const c = centroids[j];
        const dist = Math.pow(p.x - c.x, 2) + Math.pow(p.y - c.y, 2);
        if (dist < minDist) {
          minDist = dist;
          bestCentroid = j;
        }
      }

      if (assignments[i] !== bestCentroid) {
        assignments[i] = bestCentroid;
        changed = true;
      }
    }

    // Update step
    const counts = new Array(k).fill(0);
    const sumsX = new Array(k).fill(0);
    const sumsY = new Array(k).fill(0);

    for (let i = 0; i < n; i++) {
      const p = points[i];
      const cIdx = assignments[i];
      counts[cIdx]++;
      sumsX[cIdx] += p.x;
      sumsY[cIdx] += p.y;
    }

    for (let j = 0; j < k; j++) {
      if (counts[j] > 0) {
        centroids[j] = {
          x: sumsX[j] / counts[j],
          y: sumsY[j] / counts[j]
        };
      }
    }
  }

  // Calculate inertia (sum of squared distances in original scale or normalized? Normalized is standard for training, let's map back or use normalized)
  let inertia = 0;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const c = centroids[assignments[i]];
    inertia += Math.pow(p.x - c.x, 2) + Math.pow(p.y - c.y, 2);
  }

  // Map centroids back to original scale
  const originalCentroids: [number, number][] = centroids.map(c => [
    minNote + c.x * rangeNote,
    minHeure + c.y * rangeHeure
  ]);

  // Assign cluster IDs to cloned student objects
  const clusteredStudents = students.map((s, idx) => ({
    ...s,
    cluster: assignments[idx]
  }));

  // Generate Cluster descriptive information
  const info: ClusterInfo[] = [];
  for (let j = 0; j < k; j++) {
    const cStudents = clusteredStudents.filter(s => s.cluster === j);
    const size = cStudents.length;
    const avgNote = size > 0 ? cStudents.reduce((sum, s) => sum + s.noteMoyenne, 0) / size : 0;
    const avgHeures = size > 0 ? cStudents.reduce((sum, s) => sum + s.heuresTravail, 0) / size : 0;

    // Classify clusters dynamically based on stats
    let label = '';
    let profile = '';
    if (avgNote >= 14 && avgHeures >= 14) {
      label = 'Élites Académiques';
      profile = "Élèves très investis travaillant intensément et obtenant des résultats excellents. Profil idéal pour les filières scientifiques d'élite ou classes préparatoires.";
    } else if (avgNote >= 11 && avgHeures >= 10) {
      label = 'Réguliers Appliqués';
      profile = 'Élèves ayant un comportement d\'étude sérieux et des résultats satisfaisants. Progression équilibrée adaptée aux voies scientifiques générales ou littéraires de bon niveau.';
    } else if (avgNote >= 10 && avgHeures < 10) {
      label = 'Pragmatiques Autonomes';
      profile = 'Élèves obtenant la moyenne avec un temps de travail à la maison limité. Forte efficacité mais potentiel de décrochage si la difficulté s\'accroît.';
    } else if (avgNote < 10 && avgHeures >= 12) {
      label = 'En Difficulté malgré l\'Effort';
      profile = 'Élèves manifestant de la volonté mais peinant à obtenir des notes satisfaisantes. Nécessitent un soutien méthodologique urgent et un tutorat individualisé.';
    } else {
      label = 'Désengagés à Risque';
      profile = 'Élèves avec un faible investissement horaire et des résultats insuffisants. Profil de décrochage scolaire nécessitant une intervention d\'orientation ou un contrat de suivi pédagogique.';
    }

    info.push({
      id: j,
      size,
      centerNote: Math.round(avgNote * 100) / 100,
      centerHeures: Math.round(avgHeures * 100) / 100,
      label,
      profile
    });
  }

  // Sort cluster infos so that highest note clusters appear first for cleaner reading
  info.sort((a, b) => b.centerNote - a.centerNote);

  // Re-map cluster IDs in students to align with sorted info IDs (0 = top cluster, etc.)
  const finalClusteredStudents = clusteredStudents.map(s => {
    const originalClusterId = s.cluster as number;
    const sortedIdx = info.findIndex(inf => inf.id === originalClusterId);
    return {
      ...s,
      cluster: sortedIdx
    };
  });

  const sortedInfo = info.map((inf, idx) => ({
    ...inf,
    id: idx
  }));

  const sortedOriginalCentroids = info.map(inf => originalCentroids[inf.id]);

  return {
    clusters: finalClusteredStudents,
    centroids: sortedOriginalCentroids,
    inertia: Math.round(inertia * 100) / 100,
    info: sortedInfo
  };
}

// Calculate inertia array for Elbow method (K=1 to 6)
export function getElbowData(students: Student[]): { k: number; inertia: number }[] {
  const data = [];
  for (let k = 1; k <= 6; k++) {
    const { inertia } = runKMeans(students, k);
    data.push({ k, inertia });
  }
  return data;
}

// Automatically detect the "elbow" point using the maximum perpendicular distance method
export function findOptimalK(elbowData: { k: number; inertia: number }[]): number {
  if (elbowData.length < 3) return 3;

  // Line from first point (1, I_1) to last point (N, I_N)
  const p1 = elbowData[0];
  const p2 = elbowData[elbowData.length - 1];

  let maxDistance = -1;
  let optimalK = 3;

  for (let i = 1; i < elbowData.length - 1; i++) {
    const p0 = elbowData[i];
    // Distance from point p0 to line p1-p2
    // Line formula: Ax + By + C = 0
    // A = y2 - y1, B = x1 - x2, C = x2*y1 - x1*y2
    const A = p2.inertia - p1.inertia;
    const B = p1.k - p2.k;
    const C = p2.k * p1.inertia - p1.k * p2.inertia;

    const distance = Math.abs(A * p0.k + B * p0.inertia + C) / Math.sqrt(A * A + B * B);
    if (distance > maxDistance) {
      maxDistance = distance;
      optimalK = p0.k;
    }
  }

  return optimalK;
}

// ==========================================
// 4. SUPERVISED CLASSIFICATION
// ==========================================

// --- Helper Metrics Calculation ---
function calculateMetrics(
  actual: ('Scientifique' | 'Littéraire')[],
  predicted: ('Scientifique' | 'Littéraire')[]
): Omit<ModelMetrics, 'featureImportance'> {
  let tp = 0; // Sci correctly predicted Sci
  let tn = 0; // Lit correctly predicted Lit
  let fp = 0; // Lit predicted Sci
  let fn = 0; // Sci predicted Lit

  for (let i = 0; i < actual.length; i++) {
    const act = actual[i];
    const pred = predicted[i];
    if (act === 'Scientifique' && pred === 'Scientifique') tp++;
    else if (act === 'Littéraire' && pred === 'Littéraire') tn++;
    else if (act === 'Littéraire' && pred === 'Scientifique') fp++;
    else if (act === 'Scientifique' && pred === 'Littéraire') fn++;
  }

  const accuracy = (tp + tn) / actual.length;
  const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
  const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
  const f1 = (precision + recall) > 0 ? 2 * (precision * recall) / (precision + recall) : 0;

  return {
    accuracy: Math.round(accuracy * 100) / 100,
    precision: Math.round(precision * 100) / 100,
    recall: Math.round(recall * 100) / 100,
    f1: Math.round(f1 * 100) / 100,
    confusionMatrix: [
      [tn, fp],
      [fn, tp]
    ]
  };
}

// --- Logistic Regression ---
export function trainLogisticRegression(
  students: Student[],
  threshold: number
): { metrics: ModelMetrics; predictions: ('Scientifique' | 'Littéraire')[] } {
  const n = students.length;
  const actual = students.map(s => s.orientationReelle);

  // 1. Scale features noteMoyenne and heuresTravail to [0, 1]
  const notes = students.map(s => s.noteMoyenne);
  const heures = students.map(s => s.heuresTravail);
  const minNote = Math.min(...notes);
  const maxNote = Math.max(...notes);
  const minHeure = Math.min(...heures);
  const maxHeure = Math.max(...heures);

  const rangeNote = maxNote - minNote || 1;
  const rangeHeure = maxHeure - minHeure || 1;

  const X: [number, number][] = students.map(s => [
    (s.noteMoyenne - minNote) / rangeNote,
    (s.heuresTravail - minHeure) / rangeHeure
  ]);

  const Y = actual.map(o => (o === 'Scientifique' ? 1 : 0));

  // 2. Simple gradient descent training
  let w1 = 0.0;
  let w2 = 0.0;
  let b = 0.0;
  const lr = 0.1;
  const epochs = 500;

  for (let epoch = 0; epoch < epochs; epoch++) {
    let dw1 = 0;
    let dw2 = 0;
    let db = 0;

    for (let i = 0; i < n; i++) {
      const x1 = X[i][0];
      const x2 = X[i][1];
      const y = Y[i];

      const z = w1 * x1 + w2 * x2 + b;
      const pred = 1 / (1 + Math.exp(-z));
      const error = pred - y;

      dw1 += error * x1;
      dw2 += error * x2;
      db += error;
    }

    w1 -= (lr * dw1) / n;
    w2 -= (lr * dw2) / n;
    b -= (lr * db) / n;
  }

  // 3. Inference
  const predictions: ('Scientifique' | 'Littéraire')[] = [];
  const probabilities: number[] = [];

  for (let i = 0; i < n; i++) {
    const x1 = X[i][0];
    const x2 = X[i][1];
    const z = w1 * x1 + w2 * x2 + b;
    const prob = 1 / (1 + Math.exp(-z));
    probabilities.push(prob);
    predictions.push(prob >= threshold ? 'Scientifique' : 'Littéraire');
  }

  const coreMetrics = calculateMetrics(actual, predictions);

  // Feature importance: relative weight magnitude
  const totalWeight = Math.abs(w1) + Math.abs(w2) || 1;
  const featureImportance = [
    { name: 'Note Moyenne', value: Math.round((Math.abs(w1) / totalWeight) * 100) },
    { name: 'Heures de Travail', value: Math.round((Math.abs(w2) / totalWeight) * 100) }
  ];

  return {
    predictions,
    metrics: {
      ...coreMetrics,
      featureImportance
    }
  };
}

// --- Decision Tree (Max Depth 2) ---
export interface DecisionTreeNode {
  feature?: 'noteMoyenne' | 'heuresTravail';
  threshold?: number;
  prediction?: 'Scientifique' | 'Littéraire';
  left?: DecisionTreeNode;
  right?: DecisionTreeNode;
}

// Calculate Gini Impurity of a labels array
function getGini(labels: ('Scientifique' | 'Littéraire')[]): number {
  if (labels.length === 0) return 0;
  const sciCount = labels.filter(l => l === 'Scientifique').length;
  const pSci = sciCount / labels.length;
  const pLit = 1 - pSci;
  return 1 - (pSci * pSci + pLit * pLit);
}

export function buildDecisionTree(students: Student[], depth: number = 0, maxDepth: number = 2): DecisionTreeNode {
  const labels = students.map(s => s.orientationReelle);
  const n = students.length;

  // Base Cases: pure node, empty node, or max depth reached
  const sciCount = labels.filter(l => l === 'Scientifique').length;
  if (sciCount === n) return { prediction: 'Scientifique' };
  if (sciCount === 0) return { prediction: 'Littéraire' };
  if (depth >= maxDepth) {
    return { prediction: sciCount / n >= 0.5 ? 'Scientifique' : 'Littéraire' };
  }

  // Find best binary split
  let bestGini = Infinity;
  let bestFeature: 'noteMoyenne' | 'heuresTravail' | undefined;
  let bestThreshold = 0;
  let bestLeftSubset: Student[] = [];
  let bestRightSubset: Student[] = [];

  const features: ('noteMoyenne' | 'heuresTravail')[] = ['noteMoyenne', 'heuresTravail'];

  features.forEach(feat => {
    // Collect unique potential splits
    const values = students.map(s => s[feat]);
    const uniqueValues = Array.from(new Set(values)).sort((a, b) => a - b);
    
    // Evaluate splits between adjacent unique values
    for (let i = 0; i < uniqueValues.length - 1; i++) {
      const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
      const left = students.filter(s => s[feat] <= threshold);
      const right = students.filter(s => s[feat] > threshold);

      if (left.length === 0 || right.length === 0) continue;

      const giniLeft = getGini(left.map(s => s.orientationReelle));
      const giniRight = getGini(right.map(s => s.orientationReelle));

      // Weighted Gini
      const weightedGini = (left.length / n) * giniLeft + (right.length / n) * giniRight;

      if (weightedGini < bestGini) {
        bestGini = weightedGini;
        bestFeature = feat;
        bestThreshold = threshold;
        bestLeftSubset = left;
        bestRightSubset = right;
      }
    }
  });

  if (!bestFeature) {
    return { prediction: sciCount / n >= 0.5 ? 'Scientifique' : 'Littéraire' };
  }

  return {
    feature: bestFeature,
    threshold: Math.round(bestThreshold * 100) / 100,
    left: buildDecisionTree(bestLeftSubset, depth + 1, maxDepth),
    right: buildDecisionTree(bestRightSubset, depth + 1, maxDepth)
  };
}

export function predictWithTree(student: Student, node: DecisionTreeNode): 'Scientifique' | 'Littéraire' {
  if (node.prediction) return node.prediction;
  const feat = node.feature!;
  const threshold = node.threshold!;
  if (student[feat] <= threshold) {
    return predictWithTree(student, node.left!);
  } else {
    return predictWithTree(student, node.right!);
  }
}

export function runDecisionTreeModel(
  students: Student[]
): { metrics: ModelMetrics; predictions: ('Scientifique' | 'Littéraire')[]; tree: DecisionTreeNode } {
  const tree = buildDecisionTree(students, 0, 2);
  const predictions = students.map(s => predictWithTree(s, tree));
  const coreMetrics = calculateMetrics(students.map(s => s.orientationReelle), predictions);

  // Feature importance estimation based on splits Gini reduction
  // Simple heuristic based on Gini split at the root: note vs hours
  const noteSplitCount = tree.feature === 'noteMoyenne' ? 1 : 0;
  const totalSplits = 1;
  const featureImportance = [
    { name: 'Note Moyenne', value: tree.feature === 'noteMoyenne' ? 70 : 30 },
    { name: 'Heures de Travail', value: tree.feature === 'heuresTravail' ? 70 : 30 }
  ];

  return {
    predictions,
    tree,
    metrics: {
      ...coreMetrics,
      featureImportance
    }
  };
}

// --- ROC Curve Calculation Helper ---
export function getRocCurveData(
  students: Student[]
): { fpr: number; tpr: number; threshold: number }[] {
  const actual = students.map(s => s.orientationReelle);

  // Train a robust LR model and grab raw logit predictions
  const notes = students.map(s => s.noteMoyenne);
  const heures = students.map(s => s.heuresTravail);
  const minNote = Math.min(...notes);
  const maxNote = Math.max(...notes);
  const minHeure = Math.min(...heures);
  const maxHeure = Math.max(...heures);
  const rangeNote = maxNote - minNote || 1;
  const rangeHeure = maxHeure - minHeure || 1;

  const X: [number, number][] = students.map(s => [
    (s.noteMoyenne - minNote) / rangeNote,
    (s.heuresTravail - minHeure) / rangeHeure
  ]);
  const Y = actual.map(o => (o === 'Scientifique' ? 1 : 0));

  let w1 = 0.0; let w2 = 0.0; let b = 0.0;
  const lr = 0.1; const epochs = 400;

  for (let epoch = 0; epoch < epochs; epoch++) {
    let dw1 = 0; let dw2 = 0; let db = 0;
    for (let i = 0; i < students.length; i++) {
      const pred = 1 / (1 + Math.exp(-(w1 * X[i][0] + w2 * X[i][1] + b)));
      const error = pred - Y[i];
      dw1 += error * X[i][0]; dw2 += error * X[i][1]; db += error;
    }
    w1 -= (lr * dw1) / students.length;
    w2 -= (lr * dw2) / students.length;
    b -= (lr * db) / students.length;
  }

  const scores = students.map((s, i) => {
    const p = 1 / (1 + Math.exp(-(w1 * X[i][0] + w2 * X[i][1] + b)));
    return { actual: actual[i], score: p };
  });

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  const numSci = actual.filter(o => o === 'Scientifique').length;
  const numLit = actual.length - numSci;

  const data: { fpr: number; tpr: number; threshold: number }[] = [{ fpr: 0, tpr: 0, threshold: 1 }];

  let tp = 0;
  let fp = 0;

  for (let i = 0; i < scores.length; i++) {
    if (scores[i].actual === 'Scientifique') {
      tp++;
    } else {
      fp++;
    }
    data.push({
      fpr: numLit > 0 ? fp / numLit : 0,
      tpr: numSci > 0 ? tp / numSci : 0,
      threshold: scores[i].score
    });
  }

  data.push({ fpr: 1, tpr: 1, threshold: 0 });
  return data;
}
