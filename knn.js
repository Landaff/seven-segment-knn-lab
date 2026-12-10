"use strict";

const templates = ["1111110", "0110000", "1101101", "1111001", "0110011",
  "1011011", "1011111", "1110000", "1111111", "1111011"];
const candidates = [1, 3, 5, 9, 15, 25];

function generate(seed, perDigit, noise) {
  let state = seed >>> 0;
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  return templates.flatMap((pattern, label) =>
    Array.from({ length: perDigit }, () => ({
      label,
      x: [...pattern].map(bit => Number(bit) + (random() + random() - 1) * 2 * noise),
    })));
}

function rank(train, query) {
  return train.map(({ x, label }, index) => ({
    index, label, distance: x.reduce((sum, value, i) => sum + (value - query[i]) ** 2, 0),
  })).sort((a, b) => a.distance - b.distance || a.index - b.index);
}

function vote(ranked, k) {
  const neighbors = ranked.slice(0, k);
  const counts = Array(10).fill(0);
  for (const { label } of neighbors) counts[label]++;
  const max = Math.max(...counts);
  return { label: neighbors.find(row => counts[row.label] === max).label, neighbors, counts };
}

function evaluate(train, samples, values) {
  const matrices = values.map(() => Array.from({ length: 10 }, () => Array(10).fill(0)));
  for (const { x, label } of samples) {
    const ranked = rank(train, x);
    values.forEach((k, i) => matrices[i][label][vote(ranked, k).label]++);
  }
  return matrices.map((matrix, i) => ({
    k: values[i], total: samples.length, correct: matrix.reduce((n, row, label) => n + row[label], 0), matrix,
  }));
}

function run() {
  const train = generate(241, 80, .48);
  const validation = evaluate(train, generate(242, 30, .48), candidates);
  const chosen = validation.reduce((best, current) => current.correct > best.correct ? current : best).k;
  const test = generate(243, 40, .48);
  const stress = generate(244, 40, .75);
  const settings = [...new Set([1, chosen])];
  return { train, validation, chosen, test, stress,
    standard: evaluate(train, test, settings), high: evaluate(train, stress, settings) };
}

if (typeof module === "object") module.exports = { generate, rank, vote, run };
