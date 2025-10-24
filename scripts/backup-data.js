#!/usr/bin/env node

/**
 * Backup and Data Migration Script
 * Helps users backup and restore their localStorage data
 * Usage: node scripts/backup-data.js [backup|restore|migrate]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BACKUP_DIR = path.join(__dirname, '..', 'backups');
const STORAGE_KEY = 'sel-rockstar-data';

/**
 * Ensure backup directory exists
 */
function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

/**
 * Generate backup filename with timestamp
 */
function generateBackupFilename() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `backup-${timestamp}.json`;
}

/**
 * Create backup of data
 */
function createBackup(data) {
  ensureBackupDir();

  const filename = generateBackupFilename();
  const filepath = path.join(BACKUP_DIR, filename);

  const backup = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    data,
    checksum: crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex'),
  };

  fs.writeFileSync(filepath, JSON.stringify(backup, null, 2));

  console.log(`✅ Backup created: ${filepath}`);
  console.log(`   Size: ${(fs.statSync(filepath).size / 1024).toFixed(2)} KB`);
  console.log(`   Checksum: ${backup.checksum}`);

  return filepath;
}

/**
 * List all backups
 */
function listBackups() {
  ensureBackupDir();

  const files = fs.readdirSync(BACKUP_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const filepath = path.join(BACKUP_DIR, file);
      const stats = fs.statSync(filepath);
      const content = JSON.parse(fs.readFileSync(filepath, 'utf8'));

      return {
        filename: file,
        filepath,
        size: stats.size,
        created: stats.birthtime,
        timestamp: content.timestamp,
        version: content.version,
        checksum: content.checksum,
      };
    })
    .sort((a, b) => b.created - a.created);

  return files;
}

/**
 * Restore backup from file
 */
function restoreBackup(filepath) {
  if (!fs.existsSync(filepath)) {
    throw new Error(`Backup file not found: ${filepath}`);
  }

  const backup = JSON.parse(fs.readFileSync(filepath, 'utf8'));

  // Verify checksum
  const calculatedChecksum = crypto
    .createHash('sha256')
    .update(JSON.stringify(backup.data))
    .digest('hex');

  if (calculatedChecksum !== backup.checksum) {
    throw new Error('Backup checksum mismatch - file may be corrupted');
  }

  console.log(`✅ Backup restored from: ${filepath}`);
  console.log(`   Version: ${backup.version}`);
  console.log(`   Timestamp: ${backup.timestamp}`);
  console.log(`   Checksum verified: ${backup.checksum}`);

  return backup.data;
}

/**
 * Migrate data from old version to new version
 */
function migrateData(data, fromVersion, toVersion) {
  console.log(`🔄 Migrating data from v${fromVersion} to v${toVersion}...`);

  let migratedData = { ...data };

  // Migration logic for different versions
  if (fromVersion === '0.9.0' && toVersion === '1.0.0') {
    // Example migration
    if (migratedData.situations) {
      migratedData.knowledgeBase = migratedData.situations.map((s) => ({
        ...s,
        version: '1.0.0',
      }));
      delete migratedData.situations;
    }
  }

  console.log('✅ Migration completed');
  return migratedData;
}

/**
 * Export data to various formats
 */
function exportData(data, format = 'json') {
  ensureBackupDir();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  let filename, content;

  switch (format) {
    case 'json':
      filename = `export-${timestamp}.json`;
      content = JSON.stringify(data, null, 2);
      break;

    case 'csv':
      filename = `export-${timestamp}.csv`;
      content = convertToCSV(data);
      break;

    case 'txt':
      filename = `export-${timestamp}.txt`;
      content = convertToText(data);
      break;

    default:
      throw new Error(`Unsupported format: ${format}`);
  }

  const filepath = path.join(BACKUP_DIR, filename);
  fs.writeFileSync(filepath, content);

  console.log(`✅ Data exported to: ${filepath}`);
  return filepath;
}

/**
 * Convert data to CSV format
 */
function convertToCSV(data) {
  const rows = [];

  // Header
  rows.push('Type,Key,Value');

  // Flatten data
  Object.entries(data).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        rows.push(`array,${key}[${index}],${JSON.stringify(item)}`);
      });
    } else if (typeof value === 'object') {
      rows.push(`object,${key},${JSON.stringify(value)}`);
    } else {
      rows.push(`${typeof value},${key},${value}`);
    }
  });

  return rows.join('\n');
}

/**
 * Convert data to human-readable text format
 */
function convertToText(data) {
  const lines = [];

  lines.push('SEL Rockstar Data Export');
  lines.push('='.repeat(50));
  lines.push(`Export Date: ${new Date().toLocaleString()}`);
  lines.push('');

  Object.entries(data).forEach(([key, value]) => {
    lines.push(`${key}:`);
    lines.push(JSON.stringify(value, null, 2));
    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Clean old backups (keep last N backups)
 */
function cleanOldBackups(keepCount = 10) {
  const backups = listBackups();

  if (backups.length <= keepCount) {
    console.log(`✅ No old backups to clean (${backups.length} backups)`);
    return;
  }

  const toDelete = backups.slice(keepCount);

  toDelete.forEach((backup) => {
    fs.unlinkSync(backup.filepath);
    console.log(`🗑️  Deleted old backup: ${backup.filename}`);
  });

  console.log(`✅ Cleaned ${toDelete.length} old backups`);
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  try {
    switch (command) {
      case 'backup':
        console.log('⚠️  This script should be run in a browser environment');
        console.log('   Use the backup feature in the application settings');
        break;

      case 'list':
        const backups = listBackups();
        console.log(`\n📋 Found ${backups.length} backups:\n`);
        backups.forEach((backup, index) => {
          console.log(`${index + 1}. ${backup.filename}`);
          console.log(`   Created: ${backup.created.toLocaleString()}`);
          console.log(`   Size: ${(backup.size / 1024).toFixed(2)} KB`);
          console.log(`   Checksum: ${backup.checksum.substring(0, 16)}...`);
          console.log('');
        });
        break;

      case 'clean':
        const keepCount = parseInt(args[1]) || 10;
        cleanOldBackups(keepCount);
        break;

      case 'help':
      default:
        console.log('SEL Rockstar Backup & Migration Tool\n');
        console.log('Usage: node scripts/backup-data.js [command] [options]\n');
        console.log('Commands:');
        console.log('  list              List all available backups');
        console.log('  clean [count]     Keep only the last [count] backups (default: 10)');
        console.log('  help              Show this help message');
        console.log('\nNote: Backup/restore operations should be done through the web interface');
        break;
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

module.exports = {
  createBackup,
  restoreBackup,
  listBackups,
  migrateData,
  exportData,
  cleanOldBackups,
};
