import fs from 'node:fs';

const variablesPath = 'android/variables.gradle';
let variables = fs.readFileSync(variablesPath, 'utf8');
variables = variables.replace(/minSdkVersion\s*=\s*\d+/, 'minSdkVersion = 29');
variables = variables.replace(/compileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = 34');
variables = variables.replace(/targetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = 34');
fs.writeFileSync(variablesPath, variables);

const appPath = 'android/app/build.gradle';
let app = fs.readFileSync(appPath, 'utf8');
app = app.replace(/versionCode\s+\d+/, 'versionCode 101');
app = app.replace(/versionName\s+["'][^"']+["']/, "versionName '1.0.1'");
if (process.env.ANDROID_KEYSTORE_PATH) {
  const signing = `
    signingConfigs {
        release {
            storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))
            storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('ANDROID_KEY_ALIAS')
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
    }
`;
  if (!app.includes('signingConfigs')) app = app.replace(/\n    buildTypes\s*\{/, '\n' + signing + '\n    buildTypes {');
  app = app.replace(/release\s*\{\s*minifyEnabled\s+false/, 'release {\n            signingConfig signingConfigs.release\n            minifyEnabled false');
}
fs.writeFileSync(appPath, app);
console.log('Android API29+ and release signing configured');
