#!/usr/bin/env node

/**
 * Script để fix import paths sau khi reorganize folder structure
 * Chạy: node fix-imports.js
 */

const fs = require('fs');
const path = require('path');

// Map các import cũ sang import mới
const importMap = {
  // Frontend components
  "from.*['\"]../components/Hero": "from '../../components/features/Hero",
  "from.*['\"]../components/Header": "from '../../components/common/Header",
  "from.*['\"]../components/Footer": "from '../../components/common/Footer",
  "from.*['\"]../components/PetCard": "from '../../components/features/PetCard",
  
  // Backend services
  "require.*['\"]./utils/emailService": "require('../services/emailService",
  "require.*['\"]./utils/socketHelper": "require('../utils/socketHelper",
};

const walkDir = (dir, callback) => {
  fs.readdirSync(dir).forEach(file => {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);
    
    if (stat.isDirectory()) {
      walkDir(filepath, callback);
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      callback(filepath);
    }
  });
};

const fixImports = (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  Object.entries(importMap).forEach(([oldPattern, newImport]) => {
    const regex = new RegExp(oldPattern, 'g');
    if (regex.test(content)) {
      content = content.replace(regex, newImport);
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Fixed: ${filePath}`);
  }
};

console.log('🔄 Fixing import paths...\n');

walkDir('./frontend/src', fixImports);
walkDir('./backend', fixImports);

console.log('\n✅ Done! Import paths updated.');
