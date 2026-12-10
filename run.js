"use strict";
const { run, rank, vote } = require("./knn");
const { train, test, stress, ...result } = run();
const errors = stress.flatMap((row, index) => {
  const prediction = vote(rank(train, row.x), result.chosen).label;
  return prediction === row.label ? [] : [{ index, actual: row.label, prediction }];
});
console.log(JSON.stringify({ ...result, demonstration: errors[0] }, null, 2));
