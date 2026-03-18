const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const newsService = require('./services/newsService');
const contentFilter = require('./services/contentFilter');
const summarizer = require('./services/summarizer');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Middleware
app.use(express.json());

// Serve static files from dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// API Routes
app.get('/api/news', async (req, res) => {
  try {
    const { category = 'all', age = 10 } = req.query;
    
    console.log(`Fetching news for category: ${category}, age: ${age}`);
    
    // Fetch news from multiple sources
    const rawNews = await newsService.fetchNewsFromMultipleSources();
    console.log(`Fetched ${rawNews.length} total articles`);
    
    // Filter by category if not 'all'
    let categoryFilteredNews = category === 'all' 
      ? rawNews 
      : rawNews.filter(article => article.category === category);
    
    console.log(`After category filter (${category}): ${categoryFilteredNews.length} articles`);
    
    // If no articles in this category, fall back to all news
    if (categoryFilteredNews.length === 0 && category !== 'all') {
      categoryFilteredNews = rawNews;
      console.log(`Fallback: using all ${rawNews.length} articles`);
    }
    
    // Filter content for age appropriateness
    const filteredNews = await contentFilter.filterForAge(categoryFilteredNews, parseInt(age));
    console.log(`After age filter (${age}): ${filteredNews.length} articles`);
    
    // If no kid-friendly news found, fall back to all news in that category
    const newsToSummarize = filteredNews.length > 0 ? filteredNews : categoryFilteredNews;
    console.log(`Final articles to summarize: ${newsToSummarize.length}`);
    
    // Summarize content for kids
    const summarizedNews = await summarizer.summarizeForKids(newsToSummarize);
    
    res.json({
      success: true,
      data: summarizedNews,
      timestamp: new Date().toISOString(),
      source: 'real-time'
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch news',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'animals', name: 'Animals', icon: '🦁', color: '#FF6B6B' },
      { id: 'space', name: 'Space', icon: '🚀', color: '#4ECDC4' },
      { id: 'technology', name: 'Technology', icon: '💻', color: '#45B7D1' },
      { id: 'sports', name: 'Sports', icon: '⚽', color: '#96CEB4' },
      { id: 'nature', name: 'Nature', icon: '🌳', color: '#88D8B0' },
      { id: 'science', name: 'Science', icon: '🔬', color: '#DDA0DD' },
      { id: 'art', name: 'Art & Music', icon: '🎨', color: '#FFB6C1' },
      { id: 'food', name: 'Food', icon: '🍎', color: '#FFA07A' }
    ]
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Serve the frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Kids News App with Real News running on port ${PORT}`);
  console.log(`📰 Fetching real-time kid-friendly news...`);
  console.log(`🌍 Server ready at: http://localhost:${PORT}`);
});
