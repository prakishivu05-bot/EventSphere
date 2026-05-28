import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { execSync } from 'child_process';
import fs from 'fs';

dotenv.config();

// Determine if MySQL database is active locally, otherwise fallback to SQLite
let useSqlite = false;
const dialect = process.env.DB_DIALECT || 'mysql';

if (dialect === 'sqlite') {
  useSqlite = true;
} else if (process.env.DB_HOST === '127.0.0.1' || process.env.DB_HOST === 'localhost' || !process.env.DB_HOST) {
  try {
    // Synchronously check if MySQL port 3306 is listening on Windows
    const checkPort = execSync('netstat -ano | findstr 3306', { stdio: 'pipe', timeout: 500 }).toString();
    if (!checkPort || checkPort.trim() === '') {
      useSqlite = true;
    }
  } catch (e) {
    // If the port check fails or findstr returns empty, port is not active
    useSqlite = true;
  }
}

let sequelize;

if (useSqlite) {
  console.log('--------------------------------------------------------');
  console.log('🔌 DATABASE TELEMETRY: MySQL not active on local port 3306.');
  console.log('🛸 LAUNCH STATUS: Dynamic SQLite fallback system active.');
  console.log('--------------------------------------------------------');
  
  // Ensure the database storage directory is built
  const dbDir = path.join(process.cwd(), 'database');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(dbDir, 'event_sphere.sqlite'),
    logging: false,
    define: {
      timestamps: true,
      underscored: true, // Use snake_case for column naming convention
    },
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'event_sphere_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || 'root_password',
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      
      // SaaS Production Pool Settings
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      
      define: {
        timestamps: true,
        underscored: true, // Use snake_case for column naming convention
      },
    }
  );
}

export default sequelize;

