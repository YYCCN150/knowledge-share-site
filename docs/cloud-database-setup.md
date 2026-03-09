# 云端 PostgreSQL 数据库配置指南

## 支持的云数据库服务

### 1. Supabase (推荐)
**免费额度**: 500MB 数据库，50,000 MAU/月

#### 配置步骤：
1. 访问 [supabase.com](https://supabase.com) 并注册账号
2. 创建新项目
3. 在项目设置中找到数据库连接字符串
4. 复制 Connection String (URI)
5. 更新 `.env` 文件：

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
```

### 2. Railway
**免费额度**: $5/月 积分（足够运行小型项目）

#### 配置步骤：
1. 访问 [railway.app](https://railway.app) 并注册账号
2. 创建新项目，选择 PostgreSQL
3. 在服务设置中找到连接字符串
4. 更新 `.env` 文件：

```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST].railway.app:5432/railway"
```

### 3. Neon
**免费额度**: 3GB 数据库，无限制连接

#### 配置步骤：
1. 访问 [neon.tech](https://neon.tech) 并注册账号
2. 创建新项目
3. 在 Connection Details 中复制连接字符串
4. 更新 `.env` 文件：

```env
DATABASE_URL="postgresql://[USER]:[PASSWORD]@[HOST].neon.tech:5432/[DATABASE]"
```

### 4. PlanetScale
**免费额度**: 5GB 数据库，10亿行读取/月

#### 配置步骤：
1. 访问 [planetscale.com](https://planetscale.com) 并注册账号
2. 创建新数据库
3. 获取连接字符串
4. 更新 `.env` 文件：

```env
DATABASE_URL="mysql://[USER]:[PASSWORD]@gateway.[PLANET-ID].planetscale.com:3306/[DATABASE]"
```

### 5. Heroku
**免费额度**: 已停止新免费用户，但现有项目仍可使用

#### 配置步骤：
1. 安装 Heroku CLI
2. 创建应用：`heroku create your-app-name`
3. 添加 PostgreSQL 插件：`heroku addons:create heroku-postgresql:essential`
4. 获取数据库 URL：`heroku config:get DATABASE_URL`
5. 更新 `.env` 文件

## 数据库初始化

### 1. 生成 Prisma 客户端
```bash
npx prisma generate
```

### 2. 推送数据库模式
```bash
npx prisma db push
```

### 3. 初始化数据
```bash
node scripts/init-db.js
```

## 安全配置

### 1. 环境变量安全
- 不要在代码中硬编码数据库连接字符串
- 使用强密码和随机密钥
- 在生产环境中使用环境变量

### 2. 数据库安全
- 启用 SSL 连接 (`sslmode=require`)
- 限制数据库访问权限
- 定期备份数据

### 3. 连接池配置
在 Prisma schema 中添加连接池配置：

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // 连接池配置
  directUrl = env("DATABASE_URL")
}
```

## 部署配置

### Vercel 部署
1. 在 Vercel 项目设置中添加环境变量
2. 配置 DATABASE_URL
3. 部署时会自动运行数据库迁移

### Railway 部署
1. 连接 GitHub 仓库
2. 在环境变量中配置 DATABASE_URL
3. 自动部署和数据库初始化

### 其他平台
确保在部署平台中正确配置环境变量。

## 故障排除

### 连接错误
1. 检查连接字符串格式
2. 确认数据库服务正在运行
3. 检查网络连接和防火墙设置

### SSL 错误
```env
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

### 权限错误
1. 确认数据库用户有足够权限
2. 检查表和序列的访问权限

### 性能优化
1. 使用连接池
2. 添加适当的索引
3. 监控查询性能

## 示例配置文件

### Supabase 示例
```env
DATABASE_URL="postgresql://postgres.abc123:password@db.abc123.supabase.co:5432/postgres"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-use-strong-random-string-abc123def456"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123456"
PORT=3000
NODE_ENV="production"
SESSION_SECRET="your-session-secret-change-this-in-production-use-strong-random-string-xyz789uvw012"
```

### Railway 示例
```env
DATABASE_URL="postgresql://postgres:password@containers-us-west-1.railway.app:5432/railway"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-use-strong-random-string-abc123def456"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123456"
PORT=3000
NODE_ENV="production"
SESSION_SECRET="your-session-secret-change-this-in-production-use-strong-random-string-xyz789uvw012"
```

## 下一步

配置完成后，运行以下命令启动应用：

```bash
# 安装依赖
npm install

# 生成 Prisma 客户端
npx prisma generate

# 推送数据库模式
npx prisma db push

# 初始化数据
node scripts/init-db.js

# 启动应用
npm start
```

访问 http://localhost:3000 查看网站，使用 admin/admin123456 登录管理后台。
