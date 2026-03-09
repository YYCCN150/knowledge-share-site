const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const prisma = new PrismaClient();

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 会话配置
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24小时
  }
}));

// 设置视图引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 中间件：检查管理员登录状态
function requireAuth(req, res, next) {
  if (req.session && req.session.adminId) {
    next();
  } else {
    res.redirect('/admin/login');
  }
}

// 路由
// 首页
app.get('/', async (req, res) => {
  try {
    const industryCategories = await prisma.category.findMany({
      where: { type: 'INDUSTRY' },
      include: {
        articles: {
          where: { isPublished: true },
          take: 3,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    const academicCategories = await prisma.category.findMany({
      where: { type: 'ACADEMIC' },
      include: {
        articles: {
          where: { isPublished: true },
          take: 3,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.render('index', {
      industryCategories,
      academicCategories,
      title: '知识分享平台'
    });
  } catch (error) {
    console.error('首页加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 行业报告页面
app.get('/industry', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { type: 'INDUSTRY' },
      include: {
        articles: {
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.render('industry', {
      categories,
      title: '行业报告'
    });
  } catch (error) {
    console.error('行业报告页面加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 学科知识页面
app.get('/academic', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { type: 'ACADEMIC' },
      include: {
        articles: {
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.render('academic', {
      categories,
      title: '学科知识'
    });
  } catch (error) {
    console.error('学科知识页面加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 文章详情页
app.get('/article/:slug', async (req, res) => {
  try {
    const article = await prisma.article.findUnique({
      where: { slug: req.params.slug },
      include: { category: true }
    });

    if (!article || !article.isPublished) {
      return res.status(404).render('error', { message: '文章不存在' });
    }

    res.render('article', {
      article,
      title: article.title
    });
  } catch (error) {
    console.error('文章详情页加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 分类页面
app.get('/category/:slug', async (req, res) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
      include: {
        articles: {
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!category) {
      return res.status(404).render('error', { message: '分类不存在' });
    }

    res.render('category', {
      category,
      title: category.name
    });
  } catch (error) {
    console.error('分类页面加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 管理员登录页面
app.get('/admin/login', (req, res) => {
  if (req.session && req.session.adminId) {
    return res.redirect('/admin');
  }
  res.render('admin/login', { title: '管理员登录' });
});

// 管理员登录处理
app.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const admin = await prisma.admin.findUnique({
      where: { username }
    });

    if (!admin || !await bcrypt.compare(password, admin.password)) {
      return res.render('admin/login', { 
        title: '管理员登录',
        error: '用户名或密码错误'
      });
    }

    req.session.adminId = admin.id;
    res.redirect('/admin');
  } catch (error) {
    console.error('登录失败:', error);
    res.render('admin/login', { 
      title: '管理员登录',
      error: '登录失败，请重试'
    });
  }
});

// 管理员后台
app.get('/admin', requireAuth, async (req, res) => {
  try {
    const stats = {
      totalArticles: await prisma.article.count(),
      publishedArticles: await prisma.article.count({ where: { isPublished: true } }),
      totalCategories: await prisma.category.count()
    };

    res.render('admin/dashboard', {
      stats,
      title: '管理员后台'
    });
  } catch (error) {
    console.error('管理员后台加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 管理员文章管理
app.get('/admin/articles', requireAuth, async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' }
    });

    res.render('admin/articles', {
      articles,
      title: '文章管理'
    });
  } catch (error) {
    console.error('文章管理页面加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 管理员分类管理
app.get('/admin/categories', requireAuth, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        articles: {
          select: { id: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.render('admin/categories', {
      categories,
      title: '分类管理'
    });
  } catch (error) {
    console.error('分类管理页面加载失败:', error);
    res.status(500).render('error', { message: '服务器错误' });
  }
});

// 管理员退出登录
app.get('/admin/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('退出登录失败:', err);
    }
    res.redirect('/admin/login');
  });
});

// 管理员API路由
// 获取所有分类（用于编辑表单）
app.get('/api/categories', requireAuth, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    console.error('获取分类失败:', error);
    res.status(500).json({ error: '获取分类失败' });
  }
});

// 创建新分类
app.post('/api/categories', requireAuth, async (req, res) => {
  try {
    const { name, slug, type, description } = req.body;
    
    const category = await prisma.category.create({
      data: {
        name,
        slug,
        type,
        description
      }
    });
    
    res.json(category);
  } catch (error) {
    console.error('创建分类失败:', error);
    res.status(500).json({ error: '创建分类失败' });
  }
});

// 更新分类
app.put('/api/categories/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, type, description } = req.body;
    
    const category = await prisma.category.update({
      where: { id: parseInt(id) },
      data: {
        name,
        slug,
        type,
        description
      }
    });
    
    res.json(category);
  } catch (error) {
    console.error('更新分类失败:', error);
    res.status(500).json({ error: '更新分类失败' });
  }
});

// 删除分类
app.delete('/api/categories/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // 检查是否有文章使用此分类
    const articlesCount = await prisma.article.count({
      where: { categoryId: parseInt(id) }
    });
    
    if (articlesCount > 0) {
      return res.status(400).json({ error: '该分类下还有文章，无法删除' });
    }
    
    await prisma.category.delete({
      where: { id: parseInt(id) }
    });
    
    res.json({ message: '分类删除成功' });
  } catch (error) {
    console.error('删除分类失败:', error);
    res.status(500).json({ error: '删除分类失败' });
  }
});

// 创建新文章
app.post('/api/articles', requireAuth, async (req, res) => {
  try {
    const { title, slug, content, summary, type, categoryId, isPublished } = req.body;
    
    const article = await prisma.article.create({
      data: {
        title,
        slug,
        content,
        summary,
        type,
        categoryId: parseInt(categoryId),
        isPublished: Boolean(isPublished)
      },
      include: { category: true }
    });
    
    res.json(article);
  } catch (error) {
    console.error('创建文章失败:', error);
    res.status(500).json({ error: '创建文章失败' });
  }
});

// 获取单篇文章
app.get('/api/articles/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const article = await prisma.article.findUnique({
      where: { id: parseInt(id) },
      include: { category: true }
    });
    
    if (!article) {
      return res.status(404).json({ error: '文章不存在' });
    }
    
    res.json(article);
  } catch (error) {
    console.error('获取文章失败:', error);
    res.status(500).json({ error: '获取文章失败' });
  }
});

// 更新文章
app.put('/api/articles/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, content, summary, type, categoryId, isPublished } = req.body;
    
    const article = await prisma.article.update({
      where: { id: parseInt(id) },
      data: {
        title,
        slug,
        content,
        summary,
        type,
        categoryId: parseInt(categoryId),
        isPublished: Boolean(isPublished)
      },
      include: { category: true }
    });
    
    res.json(article);
  } catch (error) {
    console.error('更新文章失败:', error);
    res.status(500).json({ error: '更新文章失败' });
  }
});

// 删除文章
app.delete('/api/articles/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.article.delete({
      where: { id: parseInt(id) }
    });
    
    res.json({ message: '文章删除成功' });
  } catch (error) {
    console.error('删除文章失败:', error);
    res.status(500).json({ error: '删除文章失败' });
  }
});

// 关于页面
app.get('/about', (req, res) => {
  res.render('about', { title: '关于我们' });
});

// 404页面
app.use('*', (req, res) => {
  res.status(404).render('error', { message: '页面不存在' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).render('error', { message: '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
