# 知识分享平台

一个现代化的知识分享网站，支持行业报告和学科知识的发布与浏览。

## 功能特色

### 🌐 公开访问
- 所有人可通过链接免费浏览所有内容
- 无需注册登录即可查看
- 响应式设计，完美适配手机和电脑

### 📚 内容管理
- **行业报告专区**：科技、餐饮、互联网、新能源、美妆等行业深度分析
- **学科知识专区**：哲学、历史、文学、心理学、社会学等核心知识
- 分类筛选和搜索功能
- 文章详情页独立展示

### 🔐 管理员后台
- 安全的登录认证系统
- 发布、编辑、删除文章
- 管理分类和标签
- 数据统计和系统监控

### 🎨 设计风格
- 简洁现代的界面设计
- 淡绿色(#E6F4EA)和淡蓝色(#E1F5FE)主色调
- 流畅的动画效果
- 专业的排版布局

## 技术栈

### 后端
- **Node.js + Express**：服务器框架
- **Prisma**：数据库ORM
- **PostgreSQL**：关系型数据库
- **JWT + Session**：身份认证

### 前端
- **EJS**：模板引擎
- **Tailwind CSS**：样式框架
- **原生JavaScript**：交互逻辑

### 部署
- **云数据库**：PostgreSQL云服务
- **静态文件托管**：CDN加速
- **HTTPS**：安全加密传输

## 快速开始

### 🌤️ 云端数据库配置（推荐）

使用交互式配置向导：

```bash
npm run setup-cloud
```

支持的平台：
- **Supabase** (推荐，免费，500MB数据库)
- **Railway** (免费额度，$5/月积分)
- **Neon** (免费，3GB数据库)
- **自定义 PostgreSQL**

### 🔧 手动配置

#### 环境要求
- Node.js 16+
- 云端 PostgreSQL 数据库
- npm 或 yarn

#### 安装依赖
```bash
npm install
```

#### 环境配置
复制 `.env.example` 到 `.env` 并配置：

```env
# 云端 PostgreSQL 数据库配置
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"

# 例如：
# Supabase: postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres
# Railway: postgresql://postgres:[password]@[host].railway.app:5432/railway

# JWT密钥
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-use-strong-random-string"

# 管理员账号
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123456"

# 服务器配置
PORT=3000
NODE_ENV="production"

# 会话密钥
SESSION_SECRET="your-session-secret-change-this-in-production-use-strong-random-string"
```

#### 数据库初始化
```bash
# 生成Prisma客户端
npx prisma generate

# 运行数据库迁移
npx prisma db push

# 初始化数据（创建管理员账户和示例内容）
npm run init-db
```

#### 编译样式
```bash
npm run build:css
```

#### 启动开发服务器
```bash
npm start
```

访问 http://localhost:3000 查看网站。

## 管理员使用指南

### 登录后台
1. 访问 `/admin/login`
2. 输入管理员账号密码
3. 登录后进入管理后台

### 内容管理
- **发布文章**：支持富文本编辑，可选择分类和发布状态
- **编辑文章**：修改已发布的内容
- **删除文章**：删除不需要的内容
- **分类管理**：添加、编辑、删除文章分类

### 数据统计
- 总文章数量
- 已发布文章数量
- 分类数量统计
- 系统运行状态

## 部署指南

### 生产环境部署

1. **服务器准备**
   - 安装 Node.js 和 PostgreSQL
   - 配置防火墙和安全组

2. **数据库配置**
   - 创建 PostgreSQL 数据库
   - 配置远程访问权限

3. **应用部署**
   ```bash
   # 安装依赖
   npm install --production
   
   # 编译样式
   npm run build:css
   
   # 运行数据库迁移
   npx prisma db push
   
   # 初始化数据
   node scripts/init-db.js
   
   # 启动应用
   npm start
   ```

4. **反向代理配置**（Nginx示例）
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **SSL证书配置**
   - 使用 Let's Encrypt 免费证书
   - 配置 HTTPS 重定向

### 云服务部署

支持部署到以下云平台：
- **Vercel**：推荐，零配置部署
- **Railway**：简单易用
- **Heroku**：经典选择
- **DigitalOcean**：完全控制

## API文档

### 认证接口
- `POST /admin/login` - 管理员登录
- `GET /admin/logout` - 退出登录

### 文章接口
- `GET /api/articles` - 获取文章列表
- `GET /api/articles/:id` - 获取单篇文章
- `POST /api/articles` - 创建文章（需认证）
- `PUT /api/articles/:id` - 更新文章（需认证）
- `DELETE /api/articles/:id` - 删除文章（需认证）

### 分类接口
- `GET /api/categories` - 获取分类列表
- `POST /api/categories` - 创建分类（需认证）
- `PUT /api/categories/:id` - 更新分类（需认证）
- `DELETE /api/categories/:id` - 删除分类（需认证）

## 项目结构

```
knowledge-share-site/
├── prisma/                 # 数据库模型和迁移
│   └── schema.prisma       # Prisma数据库模式
├── public/                 # 静态资源
│   └── css/              # 样式文件
├── scripts/               # 脚本文件
│   └── init-db.js        # 数据库初始化
├── views/                # 页面模板
│   ├── admin/           # 管理后台页面
│   ├── error.ejs        # 错误页面
│   ├── about.ejs        # 关于页面
│   ├── article.ejs      # 文章详情页
│   ├── category.ejs     # 分类页面
│   ├── industry.ejs     # 行业报告页
│   ├── academic.ejs     # 学科知识页
│   └── index.ejs       # 首页
├── .env                 # 环境变量
├── package.json         # 项目配置
├── server.js           # 服务器入口
└── tailwind.config.js  # Tailwind配置
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 支持

如果您觉得这个项目有用，请给它一个 ⭐️！

如有问题或建议，请：
- 提交 [Issue](../../issues)
- 发送邮件至：contact@knowledge-share.com

---

**知识分享平台** - 让知识传播更简单 ✨
