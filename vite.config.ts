import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import zlib from 'node:zlib';

const isSingleFile = process.env.SINGLEFILE === '1';
// Opt-in via PRECOMPRESS=1 until AppInfra #233 fixes Caddy `encode` + `file_server precompressed`
// returning 206 on static deploys. Caddy compresses on the fly in the meantime (T-044).
const enablePrecompress = process.env.PRECOMPRESS === '1';

/**
 * T-036: write .br, .zst and .gz next to every compressible file in dist so Caddy's
 * `file_server { precompressed br zstd gzip }` serves them without compressing on the fly.
 * Uses Node's built-in zlib (zstd needs Node >= 22.15; skipped with a warning on older Node).
 */
function precompress(): Plugin {
  const COMPRESSIBLE = /\.(js|mjs|css|html|svg|json|txt|xml|webmanifest|glb|ico)$/i;
  const MIN_BYTES = 1024;
  let outDir = 'dist';
  return {
    name: 'mennovg-precompress',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const zstd = (zlib as unknown as { zstdCompressSync?: (b: Buffer, o?: object) => Buffer }).zstdCompressSync;
      if (!zstd) this.warn('zlib.zstdCompressSync not available (Node < 22.15): skipping .zst files');
      const walk = (dir: string): string[] =>
        readdirSync(dir).flatMap((name) => {
          const p = join(dir, name);
          return statSync(p).isDirectory() ? walk(p) : [p];
        });
      let raw = 0;
      let br = 0;
      for (const file of walk(outDir)) {
        if (!COMPRESSIBLE.test(file)) continue;
        const buf = readFileSync(file);
        if (buf.length < MIN_BYTES) continue;
        const b = zlib.brotliCompressSync(buf, {
          params: {
            [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
            [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length,
          },
        });
        writeFileSync(`${file}.br`, b);
        writeFileSync(`${file}.gz`, zlib.gzipSync(buf, { level: 9 }));
        if (zstd) {
          writeFileSync(`${file}.zst`, zstd(buf, { params: { [(zlib.constants as Record<string, number>).ZSTD_c_compressionLevel]: 19 } }));
        }
        raw += buf.length;
        br += b.length;
      }
      this.info?.(`precompressed ${(raw / 1024).toFixed(0)} KB -> ${(br / 1024).toFixed(0)} KB brotli`);
    },
  };
}

/**
 * Writes dist/version.json ({ sha, builtAt }) so the deploy-lag check can tell which mennovg
 * commit is live (9 Dec: a fix sat unshipped on main for hours without anyone noticing).
 */
function versionStamp(): Plugin {
  let outDir = 'dist';
  return {
    name: 'mennovg-version',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      let sha = process.env.GITHUB_SHA || 'unknown';
      try {
        sha = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      } catch {
        /* not a git checkout: keep the fallback */
      }
      writeFileSync(join(outDir, 'version.json'), `${JSON.stringify({ sha, builtAt: new Date().toISOString() })}\n`);
    },
  };
}

export default defineConfig({
  assetsInclude: ['**/*.glb'],
  plugins: [
    react(),
    ...(isSingleFile ? [viteSingleFile()] : [versionStamp(), ...(enablePrecompress ? [precompress()] : [])]),
  ],
  build: {
    target: 'es2020',
    // Fonts must ship as files: CSP font-src 'self' blocks data: URIs (T-028 #47).
    // Other small assets keep Vite's default 4 KB inlining.
    // T-036: no <link rel="modulepreload"> in index.html, so on slow links the poster image gets the
    // bandwidth first; the shell's vendor chunk is still found as soon as the entry parses.
    // Dynamic imports (the 3D scene) keep preloading their dependencies in parallel.
    modulePreload: {
      resolveDependencies: (_file, deps, { hostType }) => (hostType === 'html' ? [] : deps),
    },
    assetsInlineLimit: (filePath: string) => (/\.(woff2?|ttf|otf)$/i.test(filePath) ? false : undefined),
    rollupOptions: isSingleFile
      ? undefined
      : {
          output: {
            // T-036: the shell (React + HUD) must not depend on any 3D chunk, so vendors are
            // grouped by who needs them. Only `react-vendor` and the entry load up front;
            // three / r3f / the scene stream in through the StudioCanvas dynamic import.
            manualChunks(id) {
              // Vite's dynamic-import preload helper is shared by every lazy chunk: keep it in the shell.
              if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) return 'react-vendor';
              if (!id.includes('node_modules')) return undefined;
              if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
              if (/node_modules\/three\//.test(id)) return 'three';
              if (/node_modules\/(postprocessing|@react-three\/postprocessing|n8ao|maath)\//.test(id)) return 'postprocessing';
              return 'r3f';
            },
          },
        },
  },
});
