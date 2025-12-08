import * as fs from "fs";
import * as path from "path";

const errors = [];

function checkFile(filePath, patterns, errorMsg) {
  if (!fs.existsSync(filePath)) return;
  
  const content = fs.readFileSync(filePath, "utf-8");
  patterns.forEach(pattern => {
    if (pattern.test(content)) {
      errors.push(`${errorMsg}: ${filePath}`);
    }
  });
}

function checkDirectory(dir, patterns, errorMsg) {
  if (!fs.existsSync(dir)) return;
  
  const files = fs.readdirSync(dir, { recursive: true });
  files.forEach(file => {
    if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
      checkFile(path.join(dir, file), patterns, errorMsg);
    }
  });
}

// Check for SSR/ISR patterns
const ssrPatterns = [
  /getServerSideProps/,
  /getStaticProps/,
  /getInitialProps/,
  /server-only/,
  /next\/headers/,
  /cookies\(\)/,
  /dynamic\s*=\s*['"]force-dynamic['"]/,
];

checkDirectory('./app', ssrPatterns, "SSR/ISR pattern detected");
checkDirectory('./pages', ssrPatterns, "SSR/ISR pattern detected");

// Check for API routes
if (fs.existsSync('./app/api') || fs.existsSync('./pages/api')) {
  errors.push("API routes detected: app/api or pages/api");
}

// Check for dynamic routes without generateStaticParams
const dynamicRoutePattern = /\[.*\]/;
const appDir = './app';
if (fs.existsSync(appDir)) {
  const files = fs.readdirSync(appDir, { recursive: true });
  files.forEach(file => {
    if (dynamicRoutePattern.test(file)) {
      const dirPath = path.dirname(path.join(appDir, file));
      const generateStaticParamsFile = path.join(dirPath, 'generateStaticParams.ts') || 
                                       path.join(dirPath, 'generateStaticParams.tsx');
      if (!fs.existsSync(generateStaticParamsFile)) {
        errors.push(`Dynamic route ${file} missing generateStaticParams`);
      }
    }
  });
}

if (errors.length > 0) {
  console.error("\n❌ Static export check failed:\n");
  errors.forEach(error => console.error(`  - ${error}`));
  process.exit(1);
} else {
  console.log("✅ Static export check passed");
}


