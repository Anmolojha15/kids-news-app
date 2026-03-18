class ContentFilter {
  constructor() {
    // Inappropriate content keywords for children under 10
    this.inappropriateKeywords = [
      'death', 'kill', 'murder', 'violence', 'war', 'terrorism', 'attack',
      'weapon', 'gun', 'bomb', 'explosion', 'disaster', 'accident death',
      'sexual', 'abuse', 'drugs', 'alcohol', 'crime', 'prison',
      'political conflict', 'economic crisis', 'stock market crash'
    ];

    // Positive, kid-friendly keywords
    this.kidFriendlyKeywords = [
      'kids', 'children', 'school', 'education', 'animals', 'pets',
      'space', 'science', 'discovery', 'invention', 'environment',
      'nature', 'wildlife', 'conservation', 'sports', 'games',
      'art', 'music', 'books', 'reading', 'technology', 'robots',
      'dinosaurs', 'ocean', 'weather', 'spacecraft', 'astronauts'
    ];

    // News categories that are generally safe for kids
    this.safeCategories = [
      'animals', 'space', 'science', 'technology', 'sports',
      'nature', 'art', 'education', 'environment', 'health'
    ];
  }

  async filterForAge(articles, age = 10) {
    return articles.filter(article => this.isAgeAppropriate(article, age));
  }

  isAgeAppropriate(article, age) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    
    // Check for inappropriate content
    const hasInappropriateContent = this.inappropriateKeywords.some(keyword => 
      text.includes(keyword.toLowerCase())
    );
    
    if (hasInappropriateContent) {
      return false;
    }

    // For younger children (under 8), be more strict
    if (age < 8) {
      // Skip complex topics
      const complexTopics = ['economy', 'politics', 'government', 'election', 'war', 'crime'];
      const hasComplexTopics = complexTopics.some(topic => text.includes(topic));
      if (hasComplexTopics) {
        return false;
      }
    }

    // Prioritize kid-friendly content
    const hasKidFriendlyContent = this.kidFriendlyKeywords.some(keyword => 
      text.includes(keyword.toLowerCase())
    );

    // Check reading level (simple heuristic)
    const isSimpleLanguage = this.isSimpleLanguage(text);
    
    // Accept if it's kid-friendly OR simple enough
    return hasKidFriendlyContent || isSimpleLanguage;
  }

  isSimpleLanguage(text) {
    // Simple heuristic for reading level
    const words = text.split(/\s+/);
    const longWords = words.filter(word => word.length > 8).length;
    const longWordRatio = longWords / words.length;
    
    // Should have fewer than 20% long words for kids
    return longWordRatio < 0.2;
  }

  categorizeArticle(article) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    
    // Category mapping with keywords
    const categoryMap = {
      'animals': ['animal', 'pet', 'dog', 'cat', 'lion', 'tiger', 'elephant', 'dolphin'],
      'space': ['space', 'planet', 'moon', 'mars', 'astronaut', 'rocket', 'nasa', 'galaxy'],
      'technology': ['technology', 'computer', 'robot', 'app', 'software', 'internet'],
      'science': ['science', 'research', 'study', 'experiment', 'discovery', 'scientist'],
      'sports': ['sport', 'game', 'play', 'team', 'player', 'match', 'competition'],
      'nature': ['nature', 'environment', 'forest', 'ocean', 'mountain', 'climate'],
      'art': ['art', 'music', 'painting', 'drawing', 'song', 'dance', 'creative'],
      'food': ['food', 'eat', 'healthy', 'nutrition', 'cooking', 'recipe']
    };

    for (const [category, keywords] of Object.entries(categoryMap)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        return category;
      }
    }

    return 'general';
  }

  async enhanceArticleMetadata(articles) {
    return articles.map(article => ({
      ...article,
      category: this.categorizeArticle(article),
      readingLevel: this.assessReadingLevel(article),
      ageAppropriate: this.isAgeAppropriate(article, 10)
    }));
  }

  assessReadingLevel(article) {
    const text = `${article.title} ${article.description}`;
    const words = text.split(/\s+/);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    if (sentences.length === 0) return 'unknown';
    
    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = this.calculateAverageSyllables(words);
    
    // Simplified Flesch Reading Ease
    const readabilityScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    
    if (readabilityScore > 90) return 'very easy';
    if (readabilityScore > 80) return 'easy';
    if (readabilityScore > 70) return 'fairly easy';
    if (readabilityScore > 60) return 'standard';
    return 'advanced';
  }

  calculateAverageSyllables(words) {
    const syllableCount = words.reduce((total, word) => {
      return total + this.countSyllables(word);
    }, 0);
    return syllableCount / words.length;
  }

  countSyllables(word) {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    
    const vowels = 'aeiouy';
    let syllableCount = 0;
    let previousWasVowel = false;
    
    for (let i = 0; i < word.length; i++) {
      const isVowel = vowels.includes(word[i]);
      if (isVowel && !previousWasVowel) {
        syllableCount++;
      }
      previousWasVowel = isVowel;
    }
    
    // Adjust for silent 'e'
    if (word.endsWith('e') && syllableCount > 1) {
      syllableCount--;
    }
    
    return Math.max(1, syllableCount);
  }
}

module.exports = new ContentFilter();
