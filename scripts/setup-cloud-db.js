#!/usr/bin/env node

const fs = require('fs');
const readline = require('readline');
const { execSync } = require('child_process');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🌤️  云端数据库配置向导\n');
console.log('支持的平台：');
console.log('1. Supabase (推荐，免费)');
console.log('2. Railway (免费额度)');
console.log('3. Neon (免费)');
console.log('4. 自定义 PostgreSQL\n');

async function setupDatabase() {
  return new Promise((resolve) => {
    rl.question('请选择数据库平台 (1-4): ', (choice) => {
      switch (choice) {
        case '1':
          setupSupabase(resolve);
          break;
        case '2':
          setupRailway(resolve);
          break;
        case '3':
          setupNeon(resolve);
          break;
        case '4':
          setupCustom(resolve);
          break;
        default:
          console.log('❌ 无效选择');
          process.exit(1);
      }
    });
  });
}

function setupSupabase(resolve) {
  console.log('\n📝 Supabase 配置指南：');
  console.log('1. 访问 https://supabase.com');
  console.log('2. 创建新项目');
  console.log('3. 在项目设置 → Database 中找到连接字符串');
  console.log('4. 复制 "Connection String" (URI 格式)\n');
  
  rl.question('请粘贴您的 Supabase 连接字符串: ', (connectionString) => {
    if (!connectionString.includes('supabase')) {
      console.log('❌ 连接字符串格式不正确');
      process.exit(1);
    }
    updateEnvFile(connectionString, resolve);
  });
}

function setupRailway(resolve) {
  console.log('\n📝 Railway 配置指南：');
  console.log('1. 访问 https://railway.app');
  console.log('2. 创建新项目，选择 PostgreSQL');
  console.log('3. 在服务设置中找到连接字符串');
  console.log('4. 复制连接字符串\n');
  
  rl.question('请粘贴您的 Railway 连接字符串: ', (connectionString) => {
    if (!connectionString.includes('railway')) {
      console.log('❌ 连接字符串格式不正确');
      process.exit(1);
    }
    updateEnvFile(connectionString, resolve);
  });
}

function setupNeon(resolve) {
  console.log('\n📝 Neon 配置指南：');
  console.log('1. 访问 https://neon.tech');
  console.log('2. 创建新项目');
  console.log('3. 在 Connection Details 中复制连接字符串');
  console.log('4. 确保使用 Connection pooling 或 Direct 连接\n');
  
  rl.question('请粘贴您的 Neon 连接字符串: ', (connectionString) => {
    if (!connectionString.includes('neon')) {
      console.log('❌ 连接字符串格式不正确');
      process.exit(1);
    }
    updateEnvFile(connectionString, resolve);
  });
}

function setupCustom(resolve) {
  console.log('\n📝 自定义 PostgreSQL 配置：');
  console.log('连接字符串格式：');
  console.log('postgresql://username:password@host:port/database?sslmode=require\n');
  
  rl.question('请输入您的 PostgreSQL 连接字符串: ', (connectionString) => {
    if (!connectionString.startsWith('postgresql://')) {
      console.log('❌ 连接字符串格式不正确');
      process.exit(1);
    }
    updateEnvFile(connectionString, resolve);
  });
}

function updateEnvFile(connectionString, resolve) {
  try {
    // 读取现有 .env 文件
    let envContent = fs.readFileSync('.env', 'utf8');
    
    // 更新 DATABASE_URL
    envContent = envContent.replace(
      /DATABASE_URL="[^"]*"/,
      `DATABASE_URL="${connectionString}"`
    );
    
    // 生成强随机密钥
    const jwtSecret = generateRandomString(64);
    const sessionSecret = generateRandomString(64);
    
    envContent = envContent.replace(
      /JWT_SECRET="[^"]*"/,
      `JWT_SECRET="${jwtSecret}"`
    );
    
    envContent = envContent.replace(
      /SESSION_SECRET="[^"]*"/,
      `SESSION_SECRET="${sessionSecret}"`
    );
    
    // 写入更新后的内容
    fs.writeFileSync('.env', envContent);
    
    console.log('✅ 环境配置文件已更新\n');
    console.log('🔐 已生成安全密钥');
    console.log('📝 数据库连接已配置\n');
    
    resolve(connectionString);
  } catch (error) {
    console.error('❌ 更新配置文件失败:', error.message);
    process.exit(1);
  }
}

function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function testConnection(connectionString) {
  console.log('🔍 测试数据库连接...');
  
  try {
    // 临时创建测试脚本
    const testScript = `
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    await prisma.$connect();
    console.log('✅ 数据库连接成功');
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    process.exit(1);
  }
}

test();
    `;
    
    fs.writeFileSync('test-connection.js', testScript);
    execSync('node test-connection.js', { stdio: 'inherit' });
    fs.unlinkSync('test-connection.js');
    
  } catch (error) {
    console.error('❌ 无法测试数据库连接');
    process.exit(1);
  }
}

async function initializeDatabase() {
  console.log('🗄️ 初始化数据库结构...');
  
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
    console.log('✅ Prisma 客户端生成完成');
    
    execSync('npx prisma db push', { stdio: 'inherit' });
    console.log('✅ 数据库结构推送完成');
    
    execSync('node scripts/init-db.js', { stdio: 'inherit' });
    console.log('✅ 初始数据创建完成');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  }
}

// 主流程
async function main() {
  try {
    const connectionString = await setupDatabase();
    
    rl.close();
    
    await testConnection(connectionString);
    await initializeDatabase();
    
    console.log('\n🎉 云端数据库配置完成！');
    console.log('\n📋 配置信息：');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🌐 网站地址: http://localhost:3000');
    console.log('🔐 管理员入口: http://localhost:3000/admin/login');
    console.log('👤 管理员账号: admin');
    console.log('🔑 管理员密码: admin123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('\n🚀 启动命令:');
    console.log('npm start');
    
    console.log('\n☁️ 部署到云端:');
    console.log('vercel --prod');
    
  } catch (error) {
    console.error('❌ 配置失败:', error.message);
    process.exit(1);
  }
}

main();
