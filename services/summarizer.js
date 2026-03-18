const OpenAI = require('openai');

class Summarizer {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async summarizeForKids(articles) {
    const summarizedArticles = await Promise.all(
      articles.map(article => this.summarizeArticle(article))
    );
    
    return summarizedArticles.filter(article => article !== null);
  }

  async summarizeArticle(article) {
    try {
      const prompt = this.createKidFriendlyPrompt(article);
      
      if (!process.env.OPENAI_API_KEY) {
        // Fallback to basic summarization without AI
        return this.createBasicSummary(article);
      }

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a friendly news writer for children under 10 years old. Your job is to make ANY news simple, exciting, and easy to understand. Even if the news is complex or serious, rewrite it in a way that's appropriate for kids. Use simple words, short sentences, and include fun facts that kids would find interesting. Always be positive and educational."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      const summary = completion.choices[0].message.content;
      
      return {
        ...article,
        originalTitle: article.title,
        originalDescription: article.description,
        title: this.extractTitleFromSummary(summary),
        description: this.extractDescriptionFromSummary(summary),
        funFact: this.extractFunFact(summary),
        simplified: true,
        ageAppropriate: true
      };

    } catch (error) {
      console.error('Error summarizing article:', error);
      // Return basic summary as fallback
      return this.createBasicSummary(article);
    }
  }

  createKidFriendlyPrompt(article) {
    return `
Please rewrite this news article for children under 10 years old. Even if the topic is complex or serious, make it simple and appropriate:

Title: ${article.title}
Description: ${article.description}
Source: ${article.source}

Please:
1. Make the title exciting and simple
2. Write a short, easy-to-understand summary (2-3 sentences)
3. Include one fun fact that kids would find interesting
4. Use simple words and short sentences
5. Make it positive and educational
6. If the topic is serious or complex, simplify it while keeping the main idea

Format your response like this:
TITLE: [Your exciting title here]
SUMMARY: [Your simple summary here]
FUN FACT: [Your fun fact here]
`;
  }

  extractTitleFromSummary(summary) {
    const titleMatch = summary.match(/TITLE:\s*(.+?)(?=\n|$)/i);
    return titleMatch ? titleMatch[1].trim() : this.simplifyTitle(summary);
  }

  extractDescriptionFromSummary(summary) {
    const summaryMatch = summary.match(/SUMMARY:\s*(.+?)(?=\nFUN FACT:|$)/is);
    return summaryMatch ? summaryMatch[1].trim() : this.simplifyDescription(summary);
  }

  extractFunFact(summary) {
    const factMatch = summary.match(/FUN FACT:\s*(.+?)(?=\n|$)/i);
    return factMatch ? factMatch[1].trim() : null;
  }

  simplifyTitle(title) {
    // Basic title simplification
    return title
      .replace(/BREAKING:|NEWS:|LATEST:/gi, '')
      .replace(/\b(important|urgent|critical|serious)\b/gi, 'exciting')
      .substring(0, 60)
      .trim();
  }

  simplifyDescription(description) {
    // Basic description simplification
    return description
      .replace(/\b(announced|declared|stated)\b/gi, 'said')
      .replace(/\b(investigation|research|study)\b/gi, 'look')
      .replace(/\b(significant|substantial|considerable)\b/gi, 'big')
      .substring(0, 150)
      .trim();
  }

  createBasicSummary(article) {
    // Fallback summarization without AI
    const simplifiedTitle = this.simplifyTitle(article.title);
    const simplifiedDescription = this.simplifyDescription(article.description);
    
    return {
      ...article,
      originalTitle: article.title,
      originalDescription: article.description,
      title: simplifiedTitle,
      description: simplifiedDescription,
      funFact: this.generateBasicFunFact(article),
      simplified: true,
      ageAppropriate: true
    };
  }

  generateBasicFunFact(article) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    
    // Basic fun fact generation based on keywords
    if (text.includes('space') || text.includes('planet') || text.includes('nasa')) {
      return "Did you know? A day on Venus is longer than a year on Venus!";
    }
    
    if (text.includes('animal') || text.includes('dolphin') || text.includes('elephant')) {
      return "Did you know? Elephants are the only animals that can't jump!";
    }
    
    if (text.includes('ocean') || text.includes('sea')) {
      return "Did you know? The ocean covers 71% of Earth's surface!";
    }
    
    if (text.includes('dinosaur') || text.includes('fossil')) {
      return "Did you know? Some dinosaurs had feathers!";
    }
    
    if (text.includes('robot') || text.includes('technology')) {
      return "Did you know? The word 'robot' comes from a Czech word meaning 'forced work'!";
    }
    
    return "Did you know? Reading news helps you learn about the amazing world around us!";
  }

  async generateQuizQuestion(article) {
    try {
      if (!process.env.OPENAI_API_KEY) {
        return this.generateBasicQuizQuestion(article);
      }

      const prompt = `
Based on this kid-friendly news article, create one simple multiple-choice question for children under 10:

Title: ${article.title}
Description: ${article.description}

Create a question with 4 simple options (A, B, C, D) and indicate the correct answer.
Format:
QUESTION: [Your question here]
A) [Option A]
B) [Option B]
C) [Option C]
D) [Option D]
ANSWER: [Correct letter]
`;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are creating fun quiz questions for children under 10. Make questions simple and educational."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.7,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Error generating quiz question:', error);
      return this.generateBasicQuizQuestion(article);
    }
  }

  generateBasicQuizQuestion(article) {
    return `QUESTION: What was this news article mainly about?
A) Animals
B) Space
C) Sports  
D) Technology
ANSWER: A`;
  }
}

module.exports = new Summarizer();
