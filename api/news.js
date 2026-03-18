const newsService = require('../services/newsService');
const contentFilter = require('../services/contentFilter');
const summarizer = require('../services/summarizer');

module.exports = async (req, res) => {
  try {
    const { category = 'all', age = 10 } = req.query;
    
    // Fetch news from multiple sources
    const rawNews = await newsService.fetchNewsFromMultipleSources();
    
    // Filter by category if not 'all'
    let categoryFilteredNews = category === 'all' 
      ? rawNews 
      : rawNews.filter(article => article.category === category);
    
    // If no articles in this category, fall back to all news
    if (categoryFilteredNews.length === 0 && category !== 'all') {
      categoryFilteredNews = rawNews;
    }
    
    // Filter content for age appropriateness
    const filteredNews = await contentFilter.filterForAge(categoryFilteredNews, parseInt(age));
    
    // If no kid-friendly news found, fall back to all news in that category
    const newsToSummarize = filteredNews.length > 0 ? filteredNews : categoryFilteredNews;
    
    // Summarize content for kids
    const summarizedNews = await summarizer.summarizeForKids(newsToSummarize);
    
    res.json({
      success: true,
      data: summarizedNews,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch news',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};
