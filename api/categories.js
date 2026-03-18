module.exports = async (req, res) => {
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
};
