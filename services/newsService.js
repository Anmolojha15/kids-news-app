const axios = require('axios');
const cheerio = require('cheerio');

class NewsService {
  constructor() {
    this.sources = [
      {
        name: 'BBC Newsround',
        url: 'https://www.bbc.co.uk/newsround',
        rssUrl: 'https://feeds.bbci.co.uk/newsround/rss.xml',
        category: 'general'
      },
      {
        name: 'National Geographic Kids',
        url: 'https://kids.nationalgeographic.com',
        category: 'nature'
      },
      {
        name: 'NASA Space Place',
        url: 'https://spaceplace.nasa.gov',
        category: 'space'
      },
      {
        name: 'Science News for Students',
        url: 'https://www.sciencenewsforstudents.org',
        category: 'science'
      },
      {
        name: 'Sports Illustrated Kids',
        url: 'https://www.sikids.com',
        category: 'sports'
      },
      {
        name: 'Time for Kids',
        url: 'https://time.com/tfk/',
        category: 'general'
      },
      {
        name: 'Smithsonian Kids',
        url: 'https://www.si.edu/kids',
        category: 'art'
      },
      {
        name: 'Kids Health',
        url: 'https://kidshealth.org',
        category: 'health'
      }
    ];
  }

  async fetchNewsFromMultipleSources() {
    const newsPromises = this.sources.map(source => this.fetchFromSource(source));
    const results = await Promise.allSettled(newsPromises);
    
    const allNews = [];
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allNews.push(...result.value.map(article => ({
          ...article,
          source: this.sources[index].name,
          category: article.category || this.sources[index].category
        })));
      } else {
        console.error(`Failed to fetch from ${this.sources[index].name}:`, result.reason);
      }
    });
    
    // Add sample news for each category to ensure variety
    const sampleNews = this.getSampleNews();
    allNews.push(...sampleNews);
    
    return this.deduplicateNews(allNews);
  }

  getSampleNews() {
    const now = new Date();
    return [
      {
        title: "Amazing New Robot Helps Clean Ocean Plastic",
        description: "Scientists invented a special robot that can swim in the ocean and collect plastic trash to help protect sea animals.",
        url: "#",
        publishedDate: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        imageUrl: null,
        category: "technology",
        source: "Science News"
      },
      {
        title: "Baby Panda Born at Zoo - First in 10 Years!",
        description: "A tiny baby panda was born at the city zoo, and visitors can now watch the cute cub play and learn to climb.",
        url: "#",
        publishedDate: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        imageUrl: null,
        category: "animals",
        source: "Zoo News"
      },
      {
        title: "NASA Discovers New Planet with Water",
        description: "Astronomers found a new planet far away that might have water, which could mean it could support life like Earth.",
        url: "#",
        publishedDate: new Date(now.getTime() - 6 * 60 * 60 * 1000),
        imageUrl: null,
        category: "space",
        source: "NASA News"
      },
      {
        title: "Kids Win Science Fair with Solar-Powered Car",
        description: "A team of 10-year-olds built a toy car that runs only on sunlight, winning first place at the national science fair.",
        url: "#",
        publishedDate: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        imageUrl: null,
        category: "science",
        source: "Science Kids"
      },
      {
        title: "Local Soccer Team Wins Championship",
        description: "The under-12 soccer team from our town won the big championship game with a last-minute goal that made everyone cheer.",
        url: "#",
        publishedDate: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        imageUrl: null,
        category: "sports",
        source: "Sports News"
      },
      {
        title: "New Forest Park Opens for Everyone",
        description: "The city opened a beautiful new forest park with hiking trails, picnic spots, and places to watch birds and butterflies.",
        url: "#",
        publishedDate: new Date(now.getTime() - 5 * 60 * 60 * 1000),
        imageUrl: null,
        category: "nature",
        source: "City News"
      },
      {
        title: "Kids Art Exhibition at City Museum",
        description: "Young artists from schools all over the city are showing their paintings and drawings at a special exhibition just for kids.",
        url: "#",
        publishedDate: new Date(now.getTime() - 7 * 60 * 60 * 1000),
        imageUrl: null,
        category: "art",
        source: "Art News"
      },
      {
        title: "Healthy Lunch Program Helps Kids Learn Better",
        description: "Schools started serving healthier lunches with more fruits and vegetables, and teachers say students are focusing better in class.",
        url: "#",
        publishedDate: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        imageUrl: null,
        category: "food",
        source: "Health News"
      }
    ];
  }

  async fetchFromSource(source) {
    try {
      if (source.rssUrl) {
        return await this.fetchFromRSS(source);
      } else {
        return await this.fetchFromWeb(source);
      }
    } catch (error) {
      console.error(`Error fetching from ${source.name}:`, error);
      return [];
    }
  }

  async fetchFromRSS(source) {
    try {
      const response = await axios.get(source.rssUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'KidsNewsApp/1.0'
        }
      });
      
      const $ = cheerio.load(response.data, { xmlMode: true });
      const articles = [];
      
      $('item').each((index, element) => {
        const $item = $(element);
        const title = $item.find('title').text().trim();
        const description = $item.find('description').text().trim();
        const link = $item.find('link').text().trim();
        const pubDate = $item.find('pubDate').text().trim();
        
        if (title && description) {
          articles.push({
            title: this.cleanText(title),
            description: this.cleanText(description),
            url: link,
            publishedDate: pubDate ? new Date(pubDate) : new Date(),
            imageUrl: this.extractImageUrl($item),
            category: this.categorizeContent(title + ' ' + description)
          });
        }
      });
      
      return articles.slice(0, 10); // Limit to 10 articles per source
    } catch (error) {
      console.error(`RSS fetch error for ${source.name}:`, error);
      return [];
    }
  }

  async fetchFromWeb(source) {
    try {
      const response = await axios.get(source.url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'KidsNewsApp/1.0'
        }
      });
      
      const $ = cheerio.load(response.data);
      const articles = [];
      
      // Generic selectors for news articles
      const articleSelectors = [
        'article',
        '.article',
        '.news-item',
        '.story',
        'h2 a',
        'h3 a'
      ];
      
      articleSelectors.forEach(selector => {
        $(selector).slice(0, 5).each((index, element) => {
          const $element = $(element);
          const title = $element.find('h1, h2, h3').first().text().trim() || $element.text().trim();
          const link = $element.attr('href') || $element.find('a').first().attr('href');
          
          if (title && link && title.length > 20) {
            const fullText = title + ' ' + $element.find('p').first().text();
            articles.push({
              title: this.cleanText(title),
              description: this.cleanText($element.find('p').first().text() || title),
              url: this.resolveUrl(link, source.url),
              publishedDate: new Date(),
              imageUrl: this.extractImageUrl($element),
              category: this.categorizeContent(fullText)
            });
          }
        });
      });
      
      return articles.slice(0, 8);
    } catch (error) {
      console.error(`Web fetch error for ${source.name}:`, error);
      return [];
    }
  }

  categorizeContent(text) {
    const lowerText = text.toLowerCase();
    
    // Category mapping with keywords - more comprehensive
    const categoryMap = {
      'animals': [
        'animal', 'pet', 'dog', 'cat', 'lion', 'tiger', 'elephant', 'dolphin', 'bird', 'fish', 'wildlife',
        'zoo', 'monkey', 'bear', 'wolf', 'rabbit', 'horse', 'cow', 'pig', 'chicken', 'turtle', 'snake',
        'insect', 'butterfly', 'bee', 'ant', 'spider', 'octopus', 'shark', 'whale', 'seal', 'penguin'
      ],
      'space': [
        'space', 'planet', 'moon', 'mars', 'astronaut', 'rocket', 'nasa', 'galaxy', 'star', 'solar',
        'universe', 'telescope', 'satellite', 'astronomy', 'cosmos', 'meteor', 'comet', 'asteroid',
        'international space station', 'moon landing', 'space shuttle', 'mars rover'
      ],
      'technology': [
        'technology', 'computer', 'robot', 'app', 'software', 'internet', 'digital', 'tech', 'gadget',
        'smartphone', 'tablet', 'laptop', 'artificial intelligence', 'AI', 'coding', 'programming',
        'video game', 'gaming', 'virtual reality', 'VR', 'augmented reality', 'AR', 'drone', '3D printing'
      ],
      'science': [
        'science', 'research', 'study', 'experiment', 'discovery', 'scientist', 'laboratory', 'invention',
        'chemistry', 'physics', 'biology', 'medicine', 'medical', 'health', 'disease', 'cure', 'vaccine',
        'DNA', 'genetics', 'evolution', 'fossil', 'dinosaur', 'archaeology', 'paleontology'
      ],
      'sports': [
        'sport', 'game', 'play', 'team', 'player', 'match', 'competition', 'football', 'soccer', 'basketball',
        'baseball', 'tennis', 'golf', 'swimming', 'running', 'olympics', 'world cup', 'championship',
        'athlete', 'coach', 'training', 'fitness', 'exercise', 'sportsmanship'
      ],
      'nature': [
        'nature', 'environment', 'forest', 'ocean', 'mountain', 'climate', 'earth', 'conservation',
        'weather', 'rain', 'snow', 'storm', 'hurricane', 'earthquake', 'volcano', 'ecosystem',
        'pollution', 'recycling', 'sustainability', 'green energy', 'solar power', 'wind power'
      ],
      'art': [
        'art', 'music', 'painting', 'drawing', 'song', 'dance', 'creative', 'artist', 'museum',
        'sculpture', 'photography', 'film', 'movie', 'theater', 'concert', 'performance', 'exhibition',
        'gallery', 'instrument', 'piano', 'guitar', 'violin', 'drums', 'singing', 'acting'
      ],
      'food': [
        'food', 'eat', 'healthy', 'nutrition', 'cooking', 'recipe', 'fruit', 'vegetable',
        'restaurant', 'chef', 'cuisine', 'dish', 'meal', 'breakfast', 'lunch', 'dinner',
        'dessert', 'snack', 'pizza', 'hamburger', 'salad', 'soup', 'bread', 'cake', 'cookie'
      ]
    };

    // Count matches for each category
    const categoryScores = {};
    for (const [category, keywords] of Object.entries(categoryMap)) {
      categoryScores[category] = 0;
      keywords.forEach(keyword => {
        if (lowerText.includes(keyword)) {
          categoryScores[category]++;
        }
      });
    }

    // Find category with most matches
    let bestCategory = 'general';
    let highestScore = 0;
    for (const [category, score] of Object.entries(categoryScores)) {
      if (score > highestScore) {
        highestScore = score;
        bestCategory = category;
      }
    }

    return bestCategory;
  }

  cleanText(text) {
    return text
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 500);
  }

  extractImageUrl($element) {
    const imgSrc = $element.find('img').first().attr('src');
    if (imgSrc) {
      return imgSrc.startsWith('http') ? imgSrc : `https://www.bbc.co.uk${imgSrc}`;
    }
    return null;
  }

  resolveUrl(url, baseUrl) {
    if (url.startsWith('http')) {
      return url;
    }
    const base = new URL(baseUrl);
    return new URL(url, base.origin).href;
  }

  deduplicateNews(articles) {
    const seen = new Set();
    return articles.filter(article => {
      const key = article.title.toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
}

module.exports = new NewsService();
