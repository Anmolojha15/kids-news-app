# Kids News App 📰

A fun and educational news application designed specifically for children under 10 years old. The app fetches news from multiple e-newspapers and uses AI to summarize content in a kid-friendly way.

## Features 🌟

- **Age-Appropriate Content**: Filters news to ensure it's suitable for children under 10
- **AI-Powered Summarization**: Uses OpenAI to rewrite news in simple, exciting language
- **Multiple News Sources**: Fetches from kid-friendly sources like BBC Newsround, National Geographic Kids, and more
- **Interactive Categories**: Browse news by topics like Animals, Space, Technology, Sports, etc.
- **Fun Facts**: Each article includes interesting facts that kids will love
- **Colorful UI**: Bright, engaging interface designed for children
- **Responsive Design**: Works on tablets, phones, and computers

## Tech Stack 🛠️

### Backend
- **Node.js** with Express.js
- **OpenAI API** for content summarization
- **Cheerio** for web scraping
- **Axios** for HTTP requests
- **Content filtering** system

### Frontend
- **Vanilla JavaScript** (no frameworks required)
- **Webpack** for bundling
- **CSS3** with animations and gradients
- **Responsive grid layout**

## Installation 🚀

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd kids-news-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit the `.env` file and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
NODE_ENV=development
```

4. **Start the development server**
```bash
# Start backend server
npm run dev

# In a new terminal, start frontend development server
npm run dev:client
```

5. **Open your browser**
- Backend API: http://localhost:3000
- Frontend app: http://localhost:8080

## Usage 📖

### For Kids
1. **Select your age** - Choose your age from the dropdown (6-10 years old)
2. **Pick a category** - Click on colorful category buttons to explore different topics
3. **Read news** - Click on any news card to read the full article
4. **Learn fun facts** - Each article includes exciting facts!
5. **Discover more** - Click "Read More" to visit the original article

### For Parents
- The app automatically filters inappropriate content
- News is summarized using age-appropriate language
- All sources are reputable and kid-friendly
- No ads or inappropriate content

## News Sources 📰

The app fetches content from:
- BBC Newsround
- National Geographic Kids
- NASA Space Place
- Science News for Students
- Sports Illustrated Kids

## API Endpoints 🔌

### GET /api/news
Fetches filtered and summarized news articles.

**Parameters:**
- `category` (optional): Filter by category (animals, space, technology, etc.)
- `age` (optional): Target age group (6-10, default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "title": "Amazing Discovery in Space!",
      "description": "Scientists found something exciting...",
      "funFact": "Did you know? A day on Venus is longer than a year!",
      "source": "NASA Space Place",
      "category": "space",
      "publishedDate": "2024-03-18T10:00:00Z",
      "imageUrl": "https://example.com/image.jpg",
      "url": "https://example.com/full-article"
    }
  ],
  "timestamp": "2024-03-18T11:00:00Z"
}
```

### GET /api/categories
Returns available news categories.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "animals",
      "name": "Animals",
      "icon": "🦁",
      "color": "#FF6B6B"
    }
  ]
}
```

## Content Filtering 🛡️

The app includes multiple layers of content protection:

1. **Keyword Filtering**: Removes articles with inappropriate content
2. **Reading Level Assessment**: Ensures content is age-appropriate
3. **AI Summarization**: Rewrites content in kid-friendly language
4. **Source Vetting**: Only uses reputable, kid-friendly sources

## Configuration ⚙️

### Environment Variables
- `OPENAI_API_KEY`: Your OpenAI API key for summarization
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `NEWS_API_KEY`: Optional additional news API key

### Customizing News Sources
Edit `services/newsService.js` to add or modify news sources.

### Content Filtering Rules
Adjust filtering rules in `services/contentFilter.js` to customize age-appropriateness criteria.

## Contributing 🤝

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License 📄

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Safety & Privacy 🔒

- No personal data is collected
- All content is filtered for child safety
- External links open in new tabs
- No tracking or analytics

## Support 💬

If you encounter any issues or have suggestions, please:
1. Check the troubleshooting section below
2. Create an issue in the repository
3. Contact the development team

## Troubleshooting 🔧

### Common Issues

**Problem**: "OpenAI API key not found"
**Solution**: Make sure your `.env` file contains a valid OpenAI API key

**Problem**: "No news articles loading"
**Solution**: Check your internet connection and try refreshing the page

**Problem**: "Content seems inappropriate"
**Solution**: Report the issue and we'll improve our filtering algorithms

## Future Features 🚀

- [ ] Interactive quizzes for each article
- [ ] Voice reading of articles
- [ ] Parent dashboard with reading progress
- [ ] Offline mode for downloaded articles
- [ ] Multiple language support
- [ ] Bookmark favorite articles
- [ ] Share articles with friends

---

Made with ❤️ for kids who love to learn!
