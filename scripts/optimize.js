#!/usr/bin/env node

/**
 * Production Optimization Script
 * Minifies, compresses, and optimizes assets for production deployment
 * Usage: node scripts/optimize.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SRC_DIR = path.join(__dirname, '..');
const DIST_DIR = path.join(__dirname, '..', 'dist');

/**
 * Ensure dist directory exists
 */
function ensureDistDir() {
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }
}

/**
 * Copy file to dist
 */
function copyFile(src, dest) {
  fs.copyFileSync(src, dest);
  const stats = fs.statSync(dest);
  console.log(`  ✓ Copied ${path.basename(src)} (${(stats.size / 1024).toFixed(2)} KB)`);
}

/**
 * Minify HTML
 */
function minifyHTML(inputPath, outputPath) {
  const html = fs.readFileSync(inputPath, 'utf8');

  // Simple minification (you can use html-minifier for better results)
  const minified = html
    .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
    .replace(/\s+/g, ' ') // Collapse whitespace
    .replace(/>\s+</g, '><') // Remove space between tags
    .trim();

  fs.writeFileSync(outputPath, minified);

  const originalSize = fs.statSync(inputPath).size;
  const minifiedSize = fs.statSync(outputPath).size;
  const savings = ((1 - minifiedSize / originalSize) * 100).toFixed(1);

  console.log(`  ✓ Minified ${path.basename(inputPath)}: ${(originalSize / 1024).toFixed(2)} KB → ${(minifiedSize / 1024).toFixed(2)} KB (${savings}% smaller)`);
}

/**
 * Minify JavaScript
 */
function minifyJS(inputPath, outputPath) {
  try {
    // Try using terser if available
    execSync(`npx terser ${inputPath} -o ${outputPath} -c -m`, { stdio: 'ignore' });

    const originalSize = fs.statSync(inputPath).size;
    const minifiedSize = fs.statSync(outputPath).size;
    const savings = ((1 - minifiedSize / originalSize) * 100).toFixed(1);

    console.log(`  ✓ Minified ${path.basename(inputPath)}: ${(originalSize / 1024).toFixed(2)} KB → ${(minifiedSize / 1024).toFixed(2)} KB (${savings}% smaller)`);
  } catch (error) {
    // Fallback: just copy the file
    console.log(`  ⚠ Terser not available, copying ${path.basename(inputPath)} without minification`);
    copyFile(inputPath, outputPath);
  }
}

/**
 * Generate compressed versions (gzip, brotli)
 */
function compressFile(filePath) {
  const { gzipSync, brotliCompressSync } = require('zlib');
  const content = fs.readFileSync(filePath);

  // Gzip
  const gzipped = gzipSync(content, { level: 9 });
  fs.writeFileSync(`${filePath}.gz`, gzipped);

  // Brotli
  try {
    const brotli = brotliCompressSync(content, {
      params: {
        [require('zlib').constants.BROTLI_PARAM_QUALITY]: 11,
      },
    });
    fs.writeFileSync(`${filePath}.br`, brotli);

    console.log(`  ✓ Compressed ${path.basename(filePath)}:`);
    console.log(`    - Original: ${(content.length / 1024).toFixed(2)} KB`);
    console.log(`    - Gzip: ${(gzipped.length / 1024).toFixed(2)} KB`);
    console.log(`    - Brotli: ${(brotli.length / 1024).toFixed(2)} KB`);
  } catch (error) {
    console.log(`  ⚠ Brotli compression failed for ${path.basename(filePath)}`);
  }
}

/**
 * Optimize images (placeholder - requires image optimization libraries)
 */
function optimizeImages() {
  console.log('⚠️  Image optimization not implemented yet');
  console.log('   Consider using: imagemin, sharp, or online tools');
}

/**
 * Generate cache busting hashes
 */
function generateCacheBustingHash(content) {
  const crypto = require('crypto');
  return crypto.createHash('md5').update(content).digest('hex').substring(0, 8);
}

/**
 * Add cache busting to filenames
 */
function addCacheBusting(filePath) {
  const content = fs.readFileSync(filePath);
  const hash = generateCacheBustingHash(content);

  const ext = path.extname(filePath);
  const basename = path.basename(filePath, ext);
  const newPath = path.join(path.dirname(filePath), `${basename}.${hash}${ext}`);

  fs.renameSync(filePath, newPath);

  console.log(`  ✓ Added cache busting: ${path.basename(filePath)} → ${path.basename(newPath)}`);

  return newPath;
}

/**
 * Main optimization pipeline
 */
async function optimize() {
  console.log('🚀 Starting production optimization...\n');

  ensureDistDir();

  // Copy and optimize HTML files
  console.log('📄 Optimizing HTML files...');
  const htmlFiles = ['index.html', 'offline.html', 'health-check.html'];

  htmlFiles.forEach((file) => {
    const srcPath = path.join(SRC_DIR, file);
    const destPath = path.join(DIST_DIR, file);

    if (fs.existsSync(srcPath)) {
      minifyHTML(srcPath, destPath);
      compressFile(destPath);
    }
  });

  // Copy and optimize JavaScript files
  console.log('\n📜 Optimizing JavaScript files...');
  const jsFiles = [
    'service-worker.js',
    'pwa-init.js',
    'error-tracking.js',
  ];

  jsFiles.forEach((file) => {
    const srcPath = path.join(SRC_DIR, file);
    const destPath = path.join(DIST_DIR, file);

    if (fs.existsSync(srcPath)) {
      minifyJS(srcPath, destPath);
      compressFile(destPath);
    }
  });

  // Copy JSON files
  console.log('\n📋 Copying JSON files...');
  const jsonFiles = ['manifest.json'];

  jsonFiles.forEach((file) => {
    const srcPath = path.join(SRC_DIR, file);
    const destPath = path.join(DIST_DIR, file);

    if (fs.existsSync(srcPath)) {
      copyFile(srcPath, destPath);
      compressFile(destPath);
    }
  });

  // Copy deployment configs
  console.log('\n⚙️  Copying deployment configs...');
  const configFiles = ['netlify.toml', 'vercel.json', '_redirects', '_headers'];

  configFiles.forEach((file) => {
    const srcPath = path.join(SRC_DIR, file);
    const destPath = path.join(DIST_DIR, file);

    if (fs.existsSync(srcPath)) {
      copyFile(srcPath, destPath);
    }
  });

  // Copy .well-known directory
  console.log('\n🔒 Copying .well-known directory...');
  const wellKnownSrc = path.join(SRC_DIR, '.well-known');
  const wellKnownDest = path.join(DIST_DIR, '.well-known');

  if (fs.existsSync(wellKnownSrc)) {
    fs.mkdirSync(wellKnownDest, { recursive: true });
    fs.readdirSync(wellKnownSrc).forEach((file) => {
      copyFile(
        path.join(wellKnownSrc, file),
        path.join(wellKnownDest, file)
      );
    });
  }

  // Generate build info
  console.log('\n📊 Generating build info...');
  const buildInfo = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    environment: 'production',
  };

  fs.writeFileSync(
    path.join(DIST_DIR, 'build-info.json'),
    JSON.stringify(buildInfo, null, 2)
  );

  console.log('  ✓ Created build-info.json');

  // Calculate total size
  console.log('\n📦 Build summary:');
  let totalSize = 0;

  fs.readdirSync(DIST_DIR).forEach((file) => {
    const filePath = path.join(DIST_DIR, file);
    if (fs.statSync(filePath).isFile()) {
      totalSize += fs.statSync(filePath).size;
    }
  });

  console.log(`  Total size: ${(totalSize / 1024).toFixed(2)} KB`);
  console.log(`  Files: ${fs.readdirSync(DIST_DIR).length}`);

  console.log('\n✅ Optimization complete!\n');
  console.log(`📁 Output directory: ${DIST_DIR}`);
}

// Run optimization
if (require.main === module) {
  optimize().catch((error) => {
    console.error('❌ Optimization failed:', error);
    process.exit(1);
  });
}

module.exports = { optimize };
