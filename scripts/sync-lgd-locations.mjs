#!/usr/bin/env node
/**
 * Maintainable sync script to refresh src/data/indiaLocations.json
 * from the official Government of India Local Government Directory (LGD)
 * snapshot mirrored via ramSeraph/opendata.
 *
 * Usage: node scripts/sync-lgd-locations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const RELEASE_API = 'https://api.github.com/repos/ramSeraph/opendata/releases/tags/lgd-parquet-latest';
const TMP_DIR = '/tmp/lgd-sync';
const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/indiaLocations.json');

function normalizeName(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bAnd\b/g, 'and')
    .replace(/\bOf\b/g, 'of')
    .replace(/^The\s+/i, '');
}

async function run() {
  console.log('Checking latest LGD release metadata...');
  const resp = await fetch(RELEASE_API, {
    headers: { 'User-Agent': 'krishimitra-ai-lgd-sync' },
  });
  if (!resp.ok) {
    throw new Error(`Failed to fetch release metadata: ${resp.status}`);
  }
  const release = await resp.json();
  const assets = release.assets || [];

  const statesAsset = assets.find((a) => /^states\.\d{4}-\d{2}-\d{2}\..+\.parquet$/.test(a.name));
  const districtsAsset = assets.find((a) => /^districts\.\d{4}-\d{2}-\d{2}\..+\.parquet$/.test(a.name));
  if (!statesAsset || !districtsAsset) {
    throw new Error('Could not locate states/districts parquet assets in LGD release.');
  }

  const dateMatch = statesAsset.name.match(/\d{4}-\d{2}-\d{2}/);
  const snapshotDate = dateMatch ? dateMatch[0] : new Date().toISOString().slice(0, 10);

  fs.mkdirSync(TMP_DIR, { recursive: true });
  const statesBuf = Buffer.from(await (await fetch(statesAsset.browser_download_url)).arrayBuffer());
  const districtsBuf = Buffer.from(await (await fetch(districtsAsset.browser_download_url)).arrayBuffer());
  fs.writeFileSync(path.join(TMP_DIR, 'states.parquet'), statesBuf);
  fs.writeFileSync(path.join(TMP_DIR, 'districts.parquet'), districtsBuf);

  execSync(`npm --prefix ${TMP_DIR} install --no-save hyparquet hyparquet-compressors`, {
    stdio: 'inherit',
  });

  const { parquetReadObjects } = await import(`file://${TMP_DIR}/node_modules/hyparquet/src/index.js`);
  const { compressors } = await import(`file://${TMP_DIR}/node_modules/hyparquet-compressors/src/index.js`);
  const toAB = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const states = await parquetReadObjects({ file: toAB(statesBuf), compressors });
  const districts = await parquetReadObjects({ file: toAB(districtsBuf), compressors });

  const byStateCode = new Map();
  for (const s of states) {
    byStateCode.set(String(s.state_code), {
      code: String(s.state_code),
      name: normalizeName(s.state_name),
      officialName: String(s.state_name).trim(),
      type: s.state_or_ut === 'U' ? 'UT' : 'State',
      districts: [],
    });
  }

  const seen = new Set();
  for (const d of districts) {
    const sc = String(d.state_code);
    const entry = byStateCode.get(sc);
    if (!entry) continue;
    const distName = normalizeName(d.district_name);
    const key = `${sc}::${distName.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entry.districts.push({ code: String(d.district_code), name: distName });
  }

  const outputStates = Array.from(byStateCode.values())
    .map((s) => ({
      ...s,
      districts: s.districts.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const payload = {
    source: 'Local Government Directory (LGD), Ministry of Panchayati Raj, Government of India (lgdirectory.gov.in)',
    snapshotDate,
    stateCount: outputStates.length,
    districtCount: outputStates.reduce((sum, s) => sum + s.districts.length, 0),
    states: outputStates,
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2));
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`Updated ${OUTPUT_PATH} (${payload.stateCount} states/UTs, ${payload.districtCount} districts, snapshot ${snapshotDate}).`);
}

run().catch((err) => {
  console.error('LGD sync failed:', err);
  process.exit(1);
});
