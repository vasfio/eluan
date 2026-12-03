import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const CLI_PATH = resolve(import.meta.dirname, '../../dist/cli/generate.js');

function run(args: string[], cwd?: string): { stdout: string; exitCode: number } {
  try {
    const stdout = execFileSync('node', [CLI_PATH, ...args], {
      encoding: 'utf-8',
      cwd,
      timeout: 15000,
    });
    return { stdout, exitCode: 0 };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string; status?: number };
    return { stdout: (e.stdout ?? '') + (e.stderr ?? ''), exitCode: e.status ?? 1 };
  }
}

describe('CLI: bin entry point', () => {
  it('has shebang line', () => {
    const content = readFileSync(CLI_PATH, 'utf-8');
    expect(content.startsWith('#!/usr/bin/env node')).toBe(true);
  });

  it('shows help with no command', () => {
    const { stdout, exitCode } = run([]);
    expect(stdout).toContain('eluan-theme generate');
    expect(exitCode).toBe(0);
  });

  it('shows help with --help', () => {
    const { stdout, exitCode } = run(['generate', '--help']);
    expect(stdout).toContain('--accent');
    expect(exitCode).toBe(0);
  });
});

describe('CLI: --name flag', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = join(tmpdir(), `eluan-test-name-${Date.now()}`);
  });

  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  it('uses default name "custom" when --name not provided', () => {
    const { stdout, exitCode } = run(['generate', '--accent', '#FF4A2C', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('"custom"');

    const css = readFileSync(join(outDir, 'theme.css'), 'utf-8');
    expect(css).toContain('[data-theme="custom"]');
  });

  it('uses provided --name in CSS output', () => {
    const { stdout, exitCode } = run(['generate', '--accent', '#FF4A2C', '--name', 'ocean', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('"ocean"');

    const css = readFileSync(join(outDir, 'theme.css'), 'utf-8');
    expect(css).toContain('[data-theme="ocean"]');
    expect(css).not.toContain('[data-theme="custom"]');
  });
});

describe('CLI: config file support', () => {
  let outDir: string;
  let configDir: string;

  beforeEach(() => {
    outDir = join(tmpdir(), `eluan-test-config-${Date.now()}`);
    configDir = join(tmpdir(), `eluan-test-configdir-${Date.now()}`);
    mkdirSync(configDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
    rmSync(configDir, { recursive: true, force: true });
  });

  it('reads explicit --config file', () => {
    const configPath = join(configDir, 'my-config.json');
    writeFileSync(configPath, JSON.stringify({
      name: 'from-config',
      accents: ['#FF4A2C'],
      outDir,
    }));

    const { stdout, exitCode } = run(['generate', '--config', configPath]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('"from-config"');

    const css = readFileSync(join(outDir, 'theme.css'), 'utf-8');
    expect(css).toContain('[data-theme="from-config"]');
  });

  it('auto-detects eluan-theme.config.json in cwd', () => {
    writeFileSync(join(configDir, 'eluan-theme.config.json'), JSON.stringify({
      name: 'auto-detected',
      accents: ['#0F3D3E'],
      outDir,
    }));

    const { stdout, exitCode } = run(['generate'], configDir);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('"auto-detected"');
  });

  it('CLI flags override config file values', () => {
    const configPath = join(configDir, 'config.json');
    writeFileSync(configPath, JSON.stringify({
      name: 'from-config',
      accents: ['#FF4A2C'],
      outDir: join(outDir, 'wrong'),
    }));

    const { stdout, exitCode } = run([
      'generate', '--config', configPath,
      '--name', 'from-cli',
      '--accent', '#0F3D3E',
      '--out', outDir,
    ]);

    expect(exitCode).toBe(0);
    expect(stdout).toContain('"from-cli"');
    expect(stdout).toContain('#0F3D3E');

    const css = readFileSync(join(outDir, 'theme.css'), 'utf-8');
    expect(css).toContain('[data-theme="from-cli"]');
  });

  it('errors for missing --config file', () => {
    const { exitCode, stdout } = run(['generate', '--config', '/nonexistent/config.json']);
    expect(exitCode).toBe(1);
    expect(stdout).toContain('Config file not found');
  });
});

describe('CLI: generate command', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = join(tmpdir(), `eluan-test-gen-${Date.now()}`);
  });

  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  it('generates all output files', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(existsSync(join(outDir, 'primitives.json'))).toBe(true);
    expect(existsSync(join(outDir, 'semantic.json'))).toBe(true);
    expect(existsSync(join(outDir, 'theme.css'))).toBe(true);
    expect(existsSync(join(outDir, 'preview.html'))).toBe(true);
    expect(existsSync(join(outDir, 'report.md'))).toBe(true);
    expect(existsSync(join(outDir, 'custom-theme.css'))).toBe(true);
    expect(existsSync(join(outDir, 'create-theme.json'))).toBe(true);
  });

  it('writes createTheme options with light, dim and dark tokens', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--name', 'ember', '--out', outDir]);
    expect(exitCode).toBe(0);
    const options = JSON.parse(readFileSync(join(outDir, 'create-theme.json'), 'utf8'));
    expect(options.name).toBe('ember');
    expect(options.tokens['--action-primary-bg']).toMatch(/^#[0-9a-f]{6}$/);
    expect(options.modes.dark['--action-primary-bg']).toMatch(/^#[0-9a-f]{6}$/);
    expect(options.modes.dim['--action-primary-bg']).toMatch(/^#[0-9a-f]{6}$/);
    const css = readFileSync(join(outDir, 'custom-theme.css'), 'utf8');
    expect(css).toContain('[data-theme-custom="ember"][data-mode="dark"]');
    expect(css).toContain('[data-theme-custom="ember"][data-mode="dim"]');
  });

  it('writes dim into semantic.json, theme.css and the preview', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--name', 'ember', '--out', outDir]);
    expect(exitCode).toBe(0);
    const semantic = JSON.parse(readFileSync(join(outDir, 'semantic.json'), 'utf8'));
    expect(semantic['container-bg'].dim.$ref).toBe('neutral.50/100@50');
    expect(semantic['container-bg'].inherit).toBe(true);
    expect(semantic['destructive-fg'].dim.$ref).toBe('error.800');
    expect(readFileSync(join(outDir, 'theme.css'), 'utf8')).toContain('[data-theme="ember"][data-mode="dim"]');
    expect(readFileSync(join(outDir, 'preview.html'), 'utf8')).toContain('container-fg (dim)');
  });

  it('accepts --dim-chroma', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--dim-chroma', '0.9', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(readFileSync(join(outDir, 'report.md'), 'utf8')).toContain('**Dim chroma:** 0.9');
  });

  it('ignores the removed --dim-warmth instead of failing', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--dim-warmth', '0', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(readFileSync(join(outDir, 'report.md'), 'utf8')).not.toContain('Dim warmth');
  });

  it('writes the grey ramp and the accent into create-theme.json, and leaves grey tokens out', () => {
    const { exitCode } = run(['generate', '--accent', '#FF5100', '--neutral', '#909876', '--name', 'ember', '--out', outDir]);
    expect(exitCode).toBe(0);
    const options = JSON.parse(readFileSync(join(outDir, 'create-theme.json'), 'utf8'));
    expect(options.tokens['--color-neutral-0']).toBe('#ffffff');
    expect(options.tokens['--color-neutral-500']).toMatch(/^#[0-9a-f]{6}$/);
    expect(options.tokens['--action-primary-bg']).toBe('#ff5100');
    expect(options.modes.dark['--action-primary-bg']).toBe('#ff5100');
    expect(options.tokens['--container-bg']).toBeUndefined();
    expect(readFileSync(join(outDir, 'report.md'), 'utf8')).toContain('## Primary action text');
  });

  it('exits 1 for a dim chroma out of range', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--dim-chroma', '0.2', '--out', outDir]);
    expect(exitCode).toBe(1);
  });

  it('accepts --dark-lift', () => {
    const { exitCode } = run(['generate', '--accent', '#FF4A2C', '--dark-lift', '0', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(readFileSync(join(outDir, 'report.md'), 'utf8')).toContain('**Dark lift:** 0');
  });

  it('supports multiple accents', () => {
    const { stdout, exitCode } = run([
      'generate', '--accent', '#FF4A2C', '--accent', '#0F3D3E', '--out', outDir,
    ]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('#FF4A2C, #0F3D3E');
  });

  it('exits 1 for unknown command', () => {
    const { exitCode } = run(['unknown']);
    expect(exitCode).toBe(1);
  });
});

describe('CLI: --neutral and --neutral-tint', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = join(tmpdir(), `eluan-test-neutral-${Date.now()}`);
  });

  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  const neutral500 = () =>
    JSON.parse(readFileSync(join(outDir, 'primitives.json'), 'utf-8')).neutral['500'].$value as string;

  it('tints the greys toward --neutral', () => {
    const base = run(['generate', '--accent', '#FF5100', '--out', outDir]);
    expect(base.exitCode).toBe(0);
    const plain = neutral500();

    const { stdout, exitCode } = run(['generate', '--accent', '#FF5100', '--neutral', '#909876', '--neutral-tint', '0.8', '--out', outDir]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Neutral: #909876');
    expect(neutral500()).not.toBe(plain);
  });

  it('rejects a tint outside 0 to 1', () => {
    const { stdout, exitCode } = run(['generate', '--accent', '#FF5100', '--neutral-tint', '2', '--out', outDir]);
    expect(exitCode).toBe(1);
    expect(stdout).toContain('neutralTint');
  });
});
