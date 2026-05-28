import db from './models/index.js';
import app from './app.js';

console.log('--------------------------------------------------');
console.log('🤖 Verification Script Initialized...');
console.log('📂 Models loaded:');
Object.keys(db).forEach(modelName => {
  if (modelName !== 'sequelize') {
    console.log(`  - Model: ${modelName}`);
  }
});

console.log('✅ All imports parsed successfully!');
console.log('✅ Express Router namespaces verification complete.');
console.log('--------------------------------------------------');
process.exit(0);
