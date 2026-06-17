/**
 * TutorTrack Supabase connection smoke test.
 * Loads .env locally, uses anon key only — no service_role, no inserts, no key output.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) return {};
  const env = {};
  for (const line of readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

const fileEnv = loadDotEnv(resolve(projectRoot, '.env'));
const supabaseUrl = fileEnv.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = fileEnv.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function collectConfigWarnings(url, key) {
  const warnings = [];
  try {
    const parsed = new URL(url);
    if (parsed.pathname && parsed.pathname !== '/' && parsed.pathname !== '') {
      warnings.push(
        'VITE_SUPABASE_URL should be the project root only (e.g. https://<ref>.supabase.co), not include /rest/v1'
      );
    }
  } catch {
    warnings.push('VITE_SUPABASE_URL is not a valid URL');
  }
  if (key && key.split('.').length !== 3) {
    warnings.push(
      'VITE_SUPABASE_ANON_KEY does not look like a JWT — use the anon/public key from Supabase project settings'
    );
  }
  return warnings;
}

const configWarnings = isConfigured ? collectConfigWarnings(supabaseUrl, supabaseAnonKey) : [];

console.log('TutorTrack Supabase smoke test');
console.log('--------------------------------');
console.log(`configured client: ${isConfigured ? 'yes' : 'no'}`);
console.log(`VITE_SUPABASE_URL present: ${supabaseUrl ? 'yes' : 'no'}`);
console.log(`VITE_SUPABASE_ANON_KEY present: ${supabaseAnonKey ? 'yes' : 'no'}`);

if (configWarnings.length > 0) {
  console.log('config warnings:');
  for (const warning of configWarnings) {
    console.log(`  - ${warning}`);
  }
}

if (!isConfigured) {
  console.log('\nAborted: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

if (sessionError) {
  console.log(`auth session state: error (${sessionError.message})`);
} else if (sessionData?.session) {
  console.log('auth session state: active session');
} else {
  console.log('auth session state: none (expected locally)');
}

const { data, error, status } = await supabase
  .from('tutortrack_students')
  .select('id')
  .limit(1);

if (error) {
  const isRlsOrPermission =
    error.code === '42501' ||
    /permission|rls|jwt|not authorized/i.test(error.message ?? '');

  if (isRlsOrPermission) {
    console.log('table read result: RLS blocked (expected for unauthenticated anon read)');
    console.log('request reached Supabase: yes');
    console.log('RLS/security: positive — unauthenticated reads are denied');
  } else {
    console.log(`table read result: error (${error.message})`);
    console.log(`request reached Supabase: likely yes (HTTP ${status ?? 'unknown'})`);
    console.log(`error code: ${error.code ?? 'unknown'}`);
  }
} else {
  const rowCount = data?.length ?? 0;
  console.log(`table read result: reached Supabase (${rowCount} row(s) visible)`);
  if (rowCount === 0) {
    console.log('RLS/security: positive — query succeeded but no rows visible to anon');
  } else {
    console.log('RLS/security: review policies — anon read returned visible rows');
  }
}

console.log('service_role key used: no');
console.log('--------------------------------');
console.log('Smoke test complete.');
