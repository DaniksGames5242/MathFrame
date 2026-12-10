'use strict';

const fs = require('node:fs');
const {manifestFrom} = require('../update-core');

function classifyPromotion({candidate, prior, expectedBuild, expectedAttempt, publicKey}) {
  const cleanPositive = /^[1-9]\d{0,8}$/;
  if (!cleanPositive.test(expectedBuild) || !/^[1-9]\d{0,5}$/.test(expectedAttempt)) throw new Error('Invalid CI run or attempt');
  const next = manifestFrom(candidate,publicKey);
  if (next.build !== Number(expectedBuild) || next.tag !== 'board-build-' + expectedBuild + '-' + expectedAttempt)
    throw new Error('Signed candidate does not match this workflow run');
  if (prior === null) return true;
  return next.build > manifestFrom(prior,publicKey).build;
}

module.exports = {classifyPromotion};
if (require.main === module) {
  try {
    const [next, previous, run, attempt] = process.argv.slice(2);
    if (!next || !previous) throw new Error('Expected candidate and existing feed (or -)');
    const accepted = classifyPromotion({
      candidate:fs.readFileSync(next), prior:previous==='-'?null:fs.readFileSync(previous),
      expectedBuild:run, expectedAttempt:attempt, publicKey:process.env.BOARD_UPDATE_PUBLIC_KEY_PEM,
    });
    if (!accepted) {
      console.log('Stable already has this build or a newer build; refusing promotion.');
      process.exitCode = 10;
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
