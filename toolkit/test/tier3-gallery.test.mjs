// Run: node --test toolkit/test/tier3-gallery.test.mjs
// Tests for the --allow-tier3 gallery lane and the 8 promoted live Tier 3 apps under apps/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const CLI = path.resolve(HERE, '../bin/bolt-apps.mjs');
const run = (cwd, ...a) => spawnSync(process.execPath, [CLI, ...a], { cwd, encoding: 'utf8' });

const PROMOTED = [
	'expenses',
	'system-glance',
	'repo-radar',
	'around',
	'sky-watch',
	'ollama-live',
	'coroot',
	'obs',
];

test('default gallery lint still rejects Tier 3 apps with tier3_not_accepted', () => {
	for (const name of PROMOTED) {
		const r = run(REPO, 'lint', `apps/${name}`, '--json');
		assert.equal(r.status, 1, `${name} unexpectedly passed default lint`);
		const codes = JSON.parse(r.stdout).reports[0].findings.map((f) => f.code);
		assert.ok(codes.includes('tier3_not_accepted'), `${name} findings: ${codes}`);
	}
});

test('all 8 promoted apps pass lint --allow-tier3, verify, and check cleanly', () => {
	for (const name of PROMOTED) {
		const appDir = `apps/${name}`;
		const l = run(REPO, 'lint', appDir, '--allow-tier3', '--json');
		assert.equal(l.status, 0, `${name} lint failed: ${l.stdout}${l.stderr}`);
		const findings = JSON.parse(l.stdout).reports[0].findings;
		assert.deepEqual(findings, [], `${name} findings`);

		const v = run(REPO, 'verify', appDir, '--json');
		assert.equal(v.status, 0, `${name} verify failed: ${v.stdout}${v.stderr}`);

		if (fs.existsSync(path.join(REPO, appDir, 'check.json'))) {
			const c = run(REPO, 'check', appDir);
			assert.equal(c.status, 0, `${name} check failed: ${c.stdout}${c.stderr}`);
		}
	}
});

test('--allow-tier3 still blocks secrets, personal emails, and non-loopback internal URLs in scripts', () => {
	const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bolt-tier3-scan-'));
	try {
		const src = path.join(REPO, 'apps/system-glance');
		const dst = path.join(d, 'apps/system-glance');
		fs.cpSync(src, dst, { recursive: true });

		const ghSecret = 'ghp_' + 'a1B2c3D4e5'.repeat(4).slice(0, 36);
		const badHost = ['api', 'internal', 'corp'].join('.');
		const badMail = ['ops', ['acme', 'io'].join('.')].join('@');
		const scriptPath = path.join(dst, 'scripts/system-glance__system-glance.py');
		fs.appendFileSync(scriptPath, `\n# ${ghSecret}\nURL = "https://${badHost}"\nMAIL = "${badMail}"\n`);

		const r = run(d, 'lint', 'apps/system-glance', '--allow-tier3', '--json');
		assert.equal(r.status, 1);
		const codes = JSON.parse(r.stdout).reports[0].findings.map((f) => f.code);
		assert.ok(codes.includes('sensitive_secret'), codes.join(','));
		assert.ok(codes.includes('sensitive_internal_url'), codes.join(','));
		assert.ok(codes.includes('sensitive_email'), codes.join(','));
	} finally {
		fs.rmSync(d, { recursive: true, force: true });
	}
});
