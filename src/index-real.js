class KidsNewsApp {
    constructor() {
        this.currentCategory = 'all';
        this.currentAge = 10;
        this.categories = [];
        this.newsArticles = [];
        this.apiBaseUrl = window.location.origin; // Will work on both local and deployed
        this.init();
    }

    async init() {
        await this.loadCategories();
        this.setupEventListeners();
        await this.loadNews();
    }

    async loadCategories() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/categories`);
            const data = await response.json();
            
            if (data.success) {
                this.categories = [
                    { id: 'all', name: 'All News', icon: '📰', color: '#FF6B6B' },
                    ...data.data
                ];
                this.renderCategories();
            }
        } catch (error) {
            console.error('Error loading categories:', error);
            this.showError();
        }
    }

    renderCategories() {
        const categoriesContainer = document.getElementById('categories');
        categoriesContainer.innerHTML = '';

        this.categories.forEach(category => {
            const button = document.createElement('button');
            button.className = 'category-btn';
            button.dataset.category = category.id;
            
            if (category.id === this.currentCategory) {
                button.classList.add('active');
            }
            
            button.style.background = category.color;
            button.style.color = '#fff';
            button.innerHTML = `
                <span>${category.icon}</span>
                <span>${category.name}</span>
            `;
            
            button.addEventListener('click', () => {
                this.selectCategory(category.id);
            });
            
            categoriesContainer.appendChild(button);
        });
    }

    selectCategory(categoryId) {
        this.currentCategory = categoryId;
        
        // Update active state
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === categoryId) {
                btn.classList.add('active');
            }
        });
        
        this.loadNews();
    }

    setupEventListeners() {
        const ageSelect = document.getElementById('age-select');
        ageSelect.addEventListener('change', (e) => {
            this.currentAge = parseInt(e.target.value);
            this.loadNews();
        });
    }

    async loadNews() {
        this.showLoading();
        this.hideError();

        try {
            const params = new URLSearchParams({
                category: this.currentCategory,
                age: this.currentAge
            });

            const response = await fetch(`${this.apiBaseUrl}/api/news?${params}`);
            const data = await response.json();

            if (data.success) {
                this.newsArticles = data.data;
                this.renderNews();
                
                // Show timestamp for real-time updates
                if (data.timestamp) {
                    this.updateTimestamp(data.timestamp);
                }
            } else {
                this.showError();
            }
        } catch (error) {
            console.error('Error loading news:', error);
            this.showError();
        } finally {
            this.hideLoading();
        }
    }

    updateTimestamp(timestamp) {
        const date = new Date(timestamp);
        const timeString = date.toLocaleString();
        
        // Update or create timestamp display
        let timestampElement = document.getElementById('news-timestamp');
        if (!timestampElement) {
            timestampElement = document.createElement('div');
            timestampElement.id = 'news-timestamp';
            timestampElement.style.cssText = `
                text-align: center;
                color: #fff;
                margin-bottom: 20px;
                font-size: 0.9rem;
                opacity: 0.8;
            `;
            document.querySelector('.container').insertBefore(
                timestampElement, 
                document.getElementById('categories')
            );
        }
        
        timestampElement.innerHTML = `🕐 Last updated: ${timeString}`;
    }

    renderNews() {
        const newsContainer = document.getElementById('news-container');
        newsContainer.innerHTML = '';

        if (this.newsArticles.length === 0) {
            newsContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; color: #fff; padding: 40px;">
                    <h2>No news found!</h2>
                    <p>Try selecting a different category or check back later.</p>
                </div>
            `;
            return;
        }

        this.newsArticles.forEach((article, index) => {
            const card = this.createNewsCard(article, index);
            newsContainer.appendChild(card);
        });
    }

    createNewsCard(article, index) {
        const card = document.createElement('div');
        card.className = 'news-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        // Add entrance animation
        card.style.animation = 'slideInUp 0.5s ease forwards';
        card.style.opacity = '0';
        
        const categoryInfo = this.categories.find(cat => cat.id === article.category) || 
                            { icon: '📰', color: '#FF6B6B' };

        card.innerHTML = `
            <div class="news-title">${this.escapeHtml(article.title)}</div>
            <div class="news-description">${this.escapeHtml(article.description)}</div>
            ${article.funFact ? `<div class="fun-fact">💡 ${this.escapeHtml(article.funFact)}</div>` : ''}
            ${article.source === 'real-time' ? '<div class="real-time-badge">🔴 LIVE</div>' : ''}
            <div class="news-meta">
                <span class="source">${categoryInfo.icon} ${this.escapeHtml(article.source || 'News')}</span>
                <span>${this.formatDate(article.publishedDate)}</span>
            </div>
        `;

        card.addEventListener('click', () => {
            this.openArticle(article);
        });

        return card;
    }

    openArticle(article) {
        // Create a modal or navigate to article detail
        this.showArticleModal(article);
    }

    showArticleModal(article) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: 20px;
        `;

        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: #fff;
            border-radius: 20px;
            padding: 30px;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
            animation: modalSlideIn 0.3s ease;
        `;

        modalContent.innerHTML = `
            <button style="
                position: absolute;
                top: 15px;
                right: 15px;
                background: #ff6b6b;
                color: #fff;
                border: none;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                font-size: 20px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
            " onclick="this.closest('div').parentElement.remove()">×</button>
            
            <h2 style="color: #333; margin-bottom: 20px; font-size: 1.8rem;">${this.escapeHtml(article.title)}</h2>
            
            ${article.imageUrl ? `<img src="${article.imageUrl}" style="width: 100%; border-radius: 10px; margin-bottom: 20px;" alt="${this.escapeHtml(article.title)}">` : ''}
            
            <div style="color: #666; line-height: 1.6; margin-bottom: 20px; font-size: 1.1rem;">${this.escapeHtml(article.description)}</div>
            
            ${article.funFact ? `<div style="background: linear-gradient(135deg, #FFE66D, #FF6B6B); color: #fff; padding: 15px; border-radius: 15px; font-weight: bold; margin-bottom: 20px;">💡 ${this.escapeHtml(article.funFact)}</div>` : ''}
            
            ${article.source === 'real-time' ? '<div style="background: #ff6b6b; color: #fff; padding: 10px 15px; border-radius: 15px; font-weight: bold; margin-bottom: 20px;">🔴 LIVE NEWS - Just Updated!</div>' : ''}
            
            <div style="display: flex; justify-content: space-between; align-items: center; color: #999; margin-bottom: 20px;">
                <span>📰 ${this.escapeHtml(article.source || 'News')}</span>
                <span>📅 ${this.formatDate(article.publishedDate)}</span>
            </div>
            
            ${article.url ? `<a href="${article.url}" target="_blank" style="
                display: inline-block;
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: #fff;
                padding: 12px 25px;
                border-radius: 25px;
                text-decoration: none;
                font-weight: bold;
                transition: transform 0.2s ease;
            " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">Read More</a>` : ''}
        `;

        modal.appendChild(modalContent);
        document.body.appendChild(modal);

        // Close modal on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        document.getElementById('news-container').style.display = 'none';
    }

    hideLoading() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('news-container').style.display = 'grid';
    }

    showError() {
        document.getElementById('error').style.display = 'block';
        document.getElementById('news-container').style.display = 'none';
    }

    hideError() {
        document.getElementById('error').style.display = 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        if (!dateString) return 'Today';
        
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        }
    }
}

// Add CSS animations and styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes modalSlideIn {
        from {
            opacity: 0;
            transform: scale(0.9);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
    
    .real-time-badge {
        background: linear-gradient(135deg, #ff6b6b, #ff4444);
        color: #fff;
        padding: 5px 10px;
        border-radius: 15px;
        font-weight: bold;
        font-size: 0.8rem;
        margin-bottom: 10px;
        display: inline-block;
        animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.7; }
        100% { opacity: 1; }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new KidsNewsApp();
});
