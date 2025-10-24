#!/usr/bin/env node

/**
 * Generate Subresource Integrity (SRI) hashes for external resources
 * Usage: node scripts/generate-sri.js
 */

const crypto = require('crypto');
const https = require('https');
const fs = require('fs');
const path = require('path');

// External resources to generate SRI hashes for
const RESOURCES = [
  {
    name: 'Tailwind CSS',
    url: 'https://cdn.tailwindcss.com/3.3.3',
    type: 'script',
  },
  // Add more resources as needed
];

/**
 * Generate SRI hash for a given content
 */
function generateSRIHash(content, algorithm = 'sha384') {
  const hash = crypto.createHash(algorithm).update(content).digest('base64');
  return `${algorithm}-${hash}`;
}

/**
 * Fetch resource from URL
 */
function fetchResource(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(data);
        } else {
          reject(new Error(`Failed to fetch ${url}: ${res.statusCode}`));
        }
      });
    }).on('error', reject);
  });
}

/**
 * Generate SRI hashes for all resources
 */
async function generateAllSRIHashes() {
  console.log('🔒 Generating SRI hashes...\n');

  const results = [];

  for (const resource of RESOURCES) {
    try {
      console.log(`Fetching ${resource.name} from ${resource.url}...`);
      const content = await fetchResource(resource.url);

      const sha256 = generateSRIHash(content, 'sha256');
      const sha384 = generateSRIHash(content, 'sha384');
      const sha512 = generateSRIHash(content, 'sha512');

      const result = {
        name: resource.name,
        url: resource.url,
        type: resource.type,
        hashes: {
          sha256,
          sha384,
          sha512,
        },
        recommended: sha384, // SHA-384 is recommended
      };

      results.push(result);

      console.log(`✓ Generated SRI hashes for ${resource.name}`);
      console.log(`  SHA-256: ${sha256}`);
      console.log(`  SHA-384: ${sha384}`);
      console.log(`  SHA-512: ${sha512}\n`);
    } catch (error) {
      console.error(`✗ Failed to generate SRI hash for ${resource.name}:`, error.message);
    }
  }

  // Save results to file
  const outputPath = path.join(__dirname, '..', 'sri-hashes.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n✅ SRI hashes saved to ${outputPath}`);

  // Generate HTML snippets
  console.log('\n📝 HTML snippets with SRI:\n');
  results.forEach((result) => {
    if (result.type === 'script') {
      console.log(
        `<script src="${result.url}" integrity="${result.recommended}" crossorigin="anonymous"></script>`
      );
    } else if (result.type === 'link') {
      console.log(
        `<link rel="stylesheet" href="${result.url}" integrity="${result.recommended}" crossorigin="anonymous">`
      );
    }
  });

  return results;
}

/**
 * Verify SRI hash for a resource
 */
async function verifySRIHash(url, expectedHash) {
  try {
    const content = await fetchResource(url);
    const [algorithm, expectedDigest] = expectedHash.split('-');
    const actualHash = generateSRIHash(content, algorithm);

    if (actualHash === expectedHash) {
      console.log(`✓ SRI hash verified for ${url}`);
      return true;
    } else {
      console.error(`✗ SRI hash mismatch for ${url}`);
      console.error(`  Expected: ${expectedHash}`);
      console.error(`  Actual:   ${actualHash}`);
      return false;
    }
  } catch (error) {
    console.error(`✗ Failed to verify SRI hash for ${url}:`, error.message);
    return false;
  }
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args[0] === 'verify' && args[1] && args[2]) {
    // Verify mode: node generate-sri.js verify <url> <hash>
    verifySRIHash(args[1], args[2])
      .then((valid) => process.exit(valid ? 0 : 1))
      .catch((error) => {
        console.error('Error:', error);
        process.exit(1);
      });
  } else {
    // Generate mode: node generate-sri.js
    generateAllSRIHashes()
      .then(() => process.exit(0))
      .catch((error) => {
        console.error('Error:', error);
        process.exit(1);
      });
  }
}

module.exports = {
  generateSRIHash,
  generateAllSRIHashes,
  verifySRIHash,
};
