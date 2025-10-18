import React, { useState, useEffect } from 'react';
import axios from 'axios';
import WordCloud3D from './components/WordCloud3D';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

function App() {
  const [url, setUrl] = useState('');
  const [wordData, setWordData] = useState([]);
  const [topics, setTopics] = useState([]);
  const [articleTitle, setArticleTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [topicSuggestions, setTopicSuggestions] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showTopicBrowser, setShowTopicBrowser] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [expandedTopics, setExpandedTopics] = useState(new Set());
  const [selectedDetectedTopic, setSelectedDetectedTopic] = useState(null);
  const [detectedTopicArticles, setDetectedTopicArticles] = useState([]);

  // Check backend status on component mount
  useEffect(() => {
    checkBackendStatus();
    loadTopicSuggestions();
  }, []);

  const loadTopicSuggestions = async () => {
    try {
      console.log('Loading topic suggestions...');
      const response = await axios.get(`${API_BASE_URL}/topics`);
      console.log('Topics loaded:', response.data);
      setTopicSuggestions(response.data);
    } catch (err) {
      console.warn('Could not load topic suggestions:', err.message);
      // Set some fallback topics for testing
      setTopicSuggestions({
        'Technology News': [
          { title: 'Latest AI Developments', url: 'https://en.wikipedia.org/wiki/Artificial_intelligence' },
          { title: 'Space Technology Advances', url: 'https://en.wikipedia.org/wiki/Space_exploration' }
        ],
        'Business News': [
          { title: 'Global Economy Trends', url: 'https://en.wikipedia.org/wiki/Economy' },
          { title: 'Startup Innovations', url: 'https://en.wikipedia.org/wiki/Startup_company' }
        ]
      });
    }
  };

  const checkBackendStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
      if (response.data.status === 'healthy') {
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
      }
    } catch (err) {
      console.warn('Backend not available:', err.message);
      setBackendStatus('offline');
    }
  };

  // Enhanced sample URLs with more variety
  const sampleUrls = [
    {
      url: 'https://en.wikipedia.org/wiki/Artificial_intelligence',
      title: 'AI Overview'
    },
    {
      url: 'https://en.wikipedia.org/wiki/Machine_learning',
      title: 'Machine Learning'
    },
    {
      url: 'https://en.wikipedia.org/wiki/Data_science',
      title: 'Data Science'
    },
    {
      url: 'https://en.wikipedia.org/wiki/Computer_vision',
      title: 'Computer Vision'
    },
    {
      url: 'https://en.wikipedia.org/wiki/Natural_language_processing',
      title: 'NLP'
    }
  ];

  const analyzeArticle = async (articleUrl) => {
    if (!articleUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    // Validate URL format
    try {
      new URL(articleUrl);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError('');
    setWordData([]);
    setTopics([]);
    setArticleTitle('');

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, {
        url: articleUrl
      }, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = response.data;

      if (!data.words || !Array.isArray(data.words)) {
        throw new Error('Invalid response format from server');
      }

      setWordData(data.words);
      setTopics(data.topics || []);
      setArticleTitle(data.article_title || 'Article Analysis');

      // Show success message briefly
      setError(''); // Clear any previous errors

    } catch (err) {
      console.error('Analysis failed:', err);

      if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
        setError('Cannot connect to backend server. Please make sure the FastAPI server is running on port 8000.');
      } else if (err.response) {
        // Server responded with error status
        const status = err.response.status;
        const message = err.response.data?.detail || err.response.data?.message || 'Server error';

        if (status === 400) {
          setError(`Invalid request: ${message}`);
        } else if (status === 404) {
          setError('Article not found or cannot be accessed');
        } else if (status === 500) {
          setError('Server error occurred while processing the article');
        } else {
          setError(`Server error (${status}): ${message}`);
        }
      } else if (err.code === 'ECONNABORTED') {
        setError('Request timed out. The article might be too long or the server is busy.');
      } else {
        setError(err.message || 'Failed to analyze article. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    analyzeArticle(url);
  };

  const handleSampleUrl = (sampleUrl) => {
    setUrl(sampleUrl);
    analyzeArticle(sampleUrl);
  };

  const handleTopicClick = (topicName) => {
    const newExpanded = new Set(expandedTopics);
    if (newExpanded.has(topicName)) {
      newExpanded.delete(topicName);
    } else {
      newExpanded.add(topicName);
    }
    setExpandedTopics(newExpanded);
  };

  const handleDetectedTopicClick = async (topicName) => {
    // Show the latest articles list for this topic in the black box
    try {
      setSelectedDetectedTopic(topicName);
      setDetectedTopicArticles([]);

      const response = await axios.get(`${API_BASE_URL}/topic-articles/${encodeURIComponent(topicName)}`);
      const topicData = response.data || {};
      const articles = topicData[topicName] || [];
      setDetectedTopicArticles(articles);
    } catch (err) {
      console.warn('Could not load articles for topic:', topicName, err?.message || err);
      // Fallback to some default articles
      setDetectedTopicArticles([
        { title: `Latest ${topicName} Developments`, url: `https://en.wikipedia.org/wiki/${topicName.replace(' ', '_')}` },
        { title: `${topicName} Industry Overview`, url: `https://en.wikipedia.org/wiki/${topicName.replace(' ', '_')}` },
        { title: `Current ${topicName} Trends`, url: 'https://en.wikipedia.org/wiki/Current_events' }
      ]);
    }
  };

  const handleTopicArticleClick = (article) => {
    // Open the news article in a new tab, do not trigger analysis here
    try {
      window.open(article.url, '_blank', 'noopener');
    } catch (e) {
      // Fallback to same-tab navigation if pop-ups are blocked
      window.location.href = article.url;
    }
  };

  const clearResults = () => {
    setWordData([]);
    setTopics([]);
    setArticleTitle('');
    setError('');
    setSelectedTopic(null);
    setExpandedTopics(new Set());
    setSelectedDetectedTopic(null);
    setDetectedTopicArticles([]);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚀 3D Word Cloud Analyzer</h1>
        <p>Transform articles into interactive 3D word clouds with AI-powered analysis</p>

        {/* Backend status indicator */}
        <div className={`backend-status ${backendStatus}`}>
          <div className="status-dot"></div>
          <span>Backend: {backendStatus === 'online' ? 'Online' : 'Offline'}</span>
          {backendStatus === 'offline' && (
            <button onClick={checkBackendStatus} className="retry-btn">
              Retry
            </button>
          )}
        </div>
      </header>

      <div className="main-content">
        <div className="input-section">
          <form onSubmit={handleSubmit} className="url-form">
            <div className="input-group">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter article URL (e.g., https://example.com/article)"
                className="url-input"
                disabled={loading || backendStatus === 'offline'}
              />
              <button
                type="submit"
                className="analyze-btn"
                disabled={loading || !url.trim() || backendStatus === 'offline'}
              >
                {loading ? (
                  <>
                    <div className="btn-spinner"></div>
                    Analyzing...
                  </>
                ) : (
                  '🚀 Analyze'
                )}
              </button>
            </div>
          </form>

          <div className="sample-urls">
            <p>Try these sample articles:</p>
            <div className="sample-buttons">
              {sampleUrls.map((sample, index) => (
                <button
                  key={index}
                  onClick={() => handleSampleUrl(sample.url)}
                  className="sample-btn"
                  disabled={loading || backendStatus === 'offline'}
                  title={sample.url}
                >
                  {sample.title}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Browser */}
          <div className="topic-browser">
            <div className="topic-browser-header">
              <h3>📰 Browse by Topic</h3>
              <button
                onClick={() => setShowTopicBrowser(!showTopicBrowser)}
                className="toggle-btn"
              >
                {showTopicBrowser ? 'Hide Topics' : 'Show Topics'}
              </button>
            </div>

            {showTopicBrowser && (
              <>
                <div className="debug-info">
                  <small>Topics loaded: {Object.keys(topicSuggestions).length} | Backend: {backendStatus}</small>
                </div>
                <div className="topic-grid">
                  {Object.keys(topicSuggestions).length === 0 ? (
                    <div className="loading-topics">
                      <p>Loading topics...</p>
                    </div>
                  ) : (
                    Object.entries(topicSuggestions).map(([topicName, articles]) => (
                      <div key={topicName} className="topic-section">
                        <button
                          onClick={() => handleTopicClick(topicName)}
                          className={`topic-btn ${expandedTopics.has(topicName) ? 'expanded' : ''}`}
                          disabled={loading || backendStatus === 'offline'}
                        >
                          <span className="topic-name">{topicName}</span>
                          <span className="article-count">({articles.length} articles)</span>
                          <span className="expand-icon">
                            {expandedTopics.has(topicName) ? '▼' : '▶'}
                          </span>
                        </button>
                        {expandedTopics.has(topicName) && (
                          <div className="topic-articles expanded">
                            {articles.map((article, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleTopicArticleClick(article)}
                                className="article-btn"
                                disabled={loading || backendStatus === 'offline'}
                                title={article.url}
                              >
                                <span className="article-title">{article.title}</span>
                                <span className="article-arrow">→</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          {error && (
            <div className={`error-message ${error.includes('Backend') ? 'warning' : 'error'}`}>
              <div className="error-icon">
                {error.includes('Backend') ? '⚠️' : '❌'}
              </div>
              <div className="error-content">
                <p>{error}</p>
                {error.includes('Backend') && (
                  <p className="error-help">
                    Make sure to run: <code>cd "Cherry Backend Project " && python3 main.py</code>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="visualization-section">
          {loading && (
            <div className="loading">
              <div className="loading-animation">
                <div className="loading-spinner"></div>
                <div className="loading-particles">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="particle" style={{
                      animationDelay: `${i * 0.2}s`,
                      left: `${20 + i * 10}%`,
                      top: `${30 + (i % 2) * 20}%`
                    }}></div>
                  ))}
                </div>
              </div>
              <h3>Analyzing Article...</h3>
              <p>Extracting keywords and generating 3D visualization</p>
              <div className="progress-bar">
                <div className="progress-fill"></div>
              </div>
            </div>
          )}

          {!loading && wordData.length === 0 && !error && (
            <div className="welcome-message">
              <div className="welcome-icon">🌟</div>
              <h3>Welcome to 3D Word Cloud Analyzer</h3>
              <p>Enter a URL above to transform any article into an interactive 3D word cloud!</p>
              <div className="features">
                <div className="feature">
                  <span className="feature-icon">🎯</span>
                  <span>Smart keyword extraction</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">🎨</span>
                  <span>Beautiful 3D visualization</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">📊</span>
                  <span>Topic analysis</span>
                </div>
              </div>
            </div>
          )}

          {wordData.length > 0 && (
            <div className="results">
              <div className="results-header">
                <div className="article-info">
                  <h2>{articleTitle}</h2>
                  <div className="stats">
                    <span className="stat">
                      <strong>{wordData.length}</strong> keywords
                    </span>
                    <span className="stat">
                      <strong>{topics.length}</strong> topics
                    </span>
                  </div>
                </div>
                <button onClick={clearResults} className="clear-btn">
                  🗑️ Clear
                </button>
              </div>

              {topics.length > 0 && (
                <div className="topics">
                  <h3>📋 Detected Topics ({topics.length}):</h3>
                  {!selectedDetectedTopic ? (
                    <>
                      <div className="topic-tags">
                        {topics.map((topic, index) => (
                          <button
                            key={index}
                            onClick={() => handleDetectedTopicClick(topic)}
                            className={`topic-tag clickable ${selectedDetectedTopic === topic ? 'active' : ''}`}
                            title={`Click to explore ${topic}`}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                      <p className="topic-hint">💡 Click any topic to explore related articles!</p>
                    </>
                  ) : (
                    <div className="detected-topic-articles-inline">
                      <div className="detected-topic-header">
                        <h4>📰 Latest News: {selectedDetectedTopic}</h4>
                        <button
                          onClick={() => {
                            setSelectedDetectedTopic(null);
                            setDetectedTopicArticles([]);
                          }}
                          className="back-to-topics-btn"
                        >
                          ← Back to Topics
                        </button>
                      </div>
                      <div className="detected-topic-articles-list">
                        {detectedTopicArticles.map((article, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleTopicArticleClick(article)}
                            className="detected-article-btn"
                            disabled={loading || backendStatus === 'offline'}
                            title={article.url}
                          >
                            <span className="article-title">{article.title}</span>
                            <span className="article-arrow">→</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="word-cloud-container">
                <WordCloud3D words={wordData} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
