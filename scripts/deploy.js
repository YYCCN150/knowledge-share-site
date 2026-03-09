const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 开始部署知识分享平台...\n');

// 检查必要文件
const requiredFiles = [
  'package.json',
  'server.js',
  'prisma/schema.prisma',
  '.env'
];

console.log('📋 检查项目文件...');
for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    console.error(`❌ 缺少必要文件: ${file}`);
    process.exit(1);
  }
}
console.log('✅ 所有必要文件检查通过\n');

// 安装依赖
console.log('📦 安装项目依赖...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ 依赖安装完成\n');
} catch (error) {
  console.error('❌ 依赖安装失败:', error.message);
  process.exit(1);
}

// 生成Prisma客户端
console.log('🔧 生成Prisma客户端...');
try {
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('✅ Prisma客户端生成完成\n');
} catch (error) {
  console.error('❌ Prisma客户端生成失败:', error.message);
  process.exit(1);
}

// 编译CSS
console.log('🎨 编译样式文件...');
try {
  execSync('npx tailwindcss -i ./public/css/input.css -o ./public/css/style.css', { stdio: 'inherit' });
  console.log('✅ 样式编译完成\n');
} catch (error) {
  console.error('❌ 样式编译失败:', error.message);
  process.exit(1);
}

// 检查环境变量
console.log('🔍 检查环境变量...');
const envContent = fs.readFileSync('.env', 'utf8');
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD'];

for (const envVar of requiredEnvVars) {
  if (!envContent.includes(`${envVar}=`)) {
    console.error(`❌ 缺少环境变量: ${envVar}`);
    process.exit(1);
  }
}

// 检查数据库连接字符串格式
const dbUrlMatch = envContent.match(/DATABASE_URL="([^"]+)"/);
if (dbUrlMatch) {
  const dbUrl = dbUrlMatch[1];
  if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
    console.log('⚠️  检测到本地数据库连接，建议使用云端数据库');
  } else if (dbUrl.includes('sslmode=require') || dbUrl.includes('supabase') || dbUrl.includes('railway') || dbUrl.includes('neon')) {
    console.log('✅ 检测到云端数据库连接');
  } else {
    console.log('ℹ️  数据库连接格式需要确认');
  }
} else {
  console.error('❌ 无法解析数据库连接字符串');
  process.exit(1);
}

console.log('✅ 环境变量检查通过\n');

// 数据库初始化
console.log('🗄️ 初始化数据库...');
try {
  execSync('node scripts/init-db.js', { stdio: 'inherit' });
  console.log('✅ 数据库初始化完成\n');
} catch (error) {
  console.error('❌ 数据库初始化失败:', error.message);
  process.exit(1);
}

// 部署信息
console.log('🎉 部署准备完成！\n');
console.log('📋 部署信息:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🌐 网站地址: http://localhost:3000');
console.log('🔐 管理员入口: http://localhost:3000/admin/login');
console.log('👤 管理员账号: admin');
console.log('🔑 管理员密码: admin123456');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('📚 示例内容:');
console.log('- 行业报告: 科技行业、餐饮行业');
console.log('- 学科知识: 哲学思想、历史发展');
console.log('\n🚀 启动命令:');
console.log('npm start');

console.log('\n☁️ 云端部署选项:');
console.log('1. Vercel (推荐): vercel --prod');
console.log('2. Railway: 按照文档配置');
console.log('3. Heroku: 按照文档配置');

console.log('\n📖 详细文档请查看 README.md');
