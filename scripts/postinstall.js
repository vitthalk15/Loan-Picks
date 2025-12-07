const { execSync } = require('child_process');

const hasDatabaseUrl = process.env.DATABASE_URL && 
  !process.env.DATABASE_URL.includes('user:password') &&
  process.env.DATABASE_URL.trim() !== '';

if (!hasDatabaseUrl) {
  console.log('DATABASE_URL not set, using placeholder for Prisma generation...');
  process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/placeholder?schema=public';
}

try {
  console.log('Generating Prisma Client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('Prisma Client generated successfully.');
} catch (error) {
  console.warn('Prisma generate failed, but continuing build...');
  console.warn('The app will use mock data if DATABASE_URL is not configured.');
  process.exit(0);
}

