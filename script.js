// DOM Elements
const serpForm = document.getElementById('serpForm');
const resultsSection = document.getElementById('resultsSection');
const searchResults = document.getElementById('searchResults');
const searchQuery = document.getElementById('searchQuery');
const futureDate = document.getElementById('futureDate');
const insights = document.getElementById('insights');
const screenshotBtn = document.getElementById('screenshotBtn');
const shareBtn = document.getElementById('shareBtn');
const newSearchBtn = document.getElementById('newSearchBtn');

// Competitor data templates
const competitorTemplates = [
    {
        domains: ['wikipedia.org', 'investopedia.com', 'britannica.com'],
        titlePrefix: ['What is', 'Guide to', 'Understanding', 'Complete Guide'],
        type: 'educational'
    },
    {
        domains: ['amazon.com', 'walmart.com', 'target.com', 'ebay.com'],
        titlePrefix: ['Best', 'Top 10', 'Buy', 'Shop'],
        type: 'ecommerce'
    },
    {
        domains: ['forbes.com', 'businessinsider.com', 'entrepreneur.com'],
        titlePrefix: ['How to', 'The Ultimate Guide to', 'Expert Tips'],
        type: 'business'
    },
    {
        domains: ['reddit.com', 'quora.com', 'medium.com'],
        titlePrefix: ['Discussion:', 'Q&A:', 'Community:'],
        type: 'community'
    }
];

// Form submission handler
serpForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const url = document.getElementById('url').value;
    const keyword = document.getElementById('keyword').value;
    const city = document.getElementById('city').value;

    generateSERP(url, keyword, city);
});

// Generate SERP simulation
function generateSERP(url, keyword, city) {
    // Calculate future date (90 days from now)
    const future = new Date();
    future.setDate(future.getDate() + 90);
    const futureStr = future.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    futureDate.textContent = `Predicted SERP for ${futureStr}`;
    searchQuery.textContent = `${keyword} ${city}`;

    // Calculate predicted position (1-10, weighted towards top 5)
    const predictedPosition = calculatePredictedRank();

    // Generate competitor results
    const competitors = generateCompetitors(keyword, city, 10);

    // Insert user's site at predicted position
    competitors.splice(predictedPosition - 1, 0, {
        isUser: true,
        url: url,
        title: `${keyword} - ${extractDomain(url)}`,
        description: `Looking for ${keyword} in ${city}? Visit ${extractDomain(url)} for the best results and solutions. Trusted by thousands of customers.`,
        domain: extractDomain(url),
        position: predictedPosition
    });

    // Render results
    renderSearchResults(competitors);

    // Generate insights
    generateInsights(predictedPosition, keyword, city);

    // Show results section
    resultsSection.style.display = 'block';

    // Smooth scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Calculate predicted ranking (weighted towards top positions)
function calculatePredictedRank() {
    const weights = [25, 20, 15, 12, 10, 8, 5, 3, 1, 1]; // Higher chance for top positions
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < weights.length; i++) {
        random -= weights[i];
        if (random <= 0) {
            return i + 1;
        }
    }
    return 1; // Fallback
}

// Extract domain from URL
function extractDomain(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.replace('www.', '');
    } catch {
        return url;
    }
}

// Generate competitor results
function generateCompetitors(keyword, city, count) {
    const competitors = [];
    const usedDomains = new Set();

    for (let i = 0; i < count; i++) {
        const template = competitorTemplates[Math.floor(Math.random() * competitorTemplates.length)];
        let domain;

        do {
            domain = template.domains[Math.floor(Math.random() * template.domains.length)];
        } while (usedDomains.has(domain) && usedDomains.size < 20);

        usedDomains.add(domain);

        const titlePrefix = template.titlePrefix[Math.floor(Math.random() * template.titlePrefix.length)];

        competitors.push({
            isUser: false,
            url: `https://${domain}`,
            title: `${titlePrefix} ${keyword} in ${city}`,
            description: generateDescription(keyword, city, template.type),
            domain: domain,
            position: i + 1
        });
    }

    return competitors;
}

// Generate realistic descriptions
function generateDescription(keyword, city, type) {
    const descriptions = {
        educational: `Learn everything about ${keyword} in ${city}. Comprehensive guides, expert insights, and detailed information to help you understand.`,
        ecommerce: `Shop the best ${keyword} in ${city}. Free shipping, great prices, and thousands of satisfied customers. Order today!`,
        business: `Discover professional ${keyword} services in ${city}. Expert advice, proven strategies, and industry-leading solutions.`,
        community: `Join the discussion about ${keyword} in ${city}. Real experiences, honest reviews, and community recommendations.`
    };

    return descriptions[type] || `Find the best ${keyword} in ${city}. Quality results and trusted information.`;
}

// Render search results
function renderSearchResults(results) {
    searchResults.innerHTML = '';

    results.forEach((result, index) => {
        const resultDiv = document.createElement('div');
        resultDiv.className = result.isUser ? 'search-result user-result' : 'search-result';

        resultDiv.innerHTML = `
            ${result.isUser ? `<div class="rank-badge">🎯 Position #${result.position}</div>` : ''}
            <div class="result-url">
                <div class="favicon"></div>
                <span class="breadcrumb">${result.domain}</span>
            </div>
            <div class="result-title">${result.title}</div>
            ${result.isUser ? '<div class="result-date">90 days from now</div>' : ''}
            <div class="result-description">${result.description}</div>
            ${result.isUser && result.position <= 5 ?
                `<span class="displacement-badge">⬆️ Outranking ${10 - result.position} competitors</span>` : ''}
        `;

        searchResults.appendChild(resultDiv);
    });
}

// Generate insights
function generateInsights(position, keyword, city) {
    const clickThroughRates = {
        1: 28.5, 2: 15.7, 3: 11.0, 4: 8.0, 5: 7.2,
        6: 5.1, 7: 4.0, 8: 3.2, 9: 2.8, 10: 2.5
    };

    const estimatedSearches = Math.floor(Math.random() * 50000) + 10000;
    const ctr = clickThroughRates[position] || 2.0;
    const estimatedClicks = Math.floor((estimatedSearches * ctr) / 100);
    const estimatedTraffic = estimatedClicks * 30; // Monthly estimate

    const conversionRate = (Math.random() * 3 + 1).toFixed(1); // 1-4%
    const estimatedConversions = Math.floor((estimatedTraffic * conversionRate) / 100);

    insights.innerHTML = `
        <div class="insight-item">
            <div class="insight-label">Predicted Position</div>
            <div class="insight-value">#${position} on Google</div>
        </div>
        <div class="insight-item">
            <div class="insight-label">Estimated Monthly Searches</div>
            <div class="insight-value">${estimatedSearches.toLocaleString()} searches</div>
        </div>
        <div class="insight-item">
            <div class="insight-label">Expected Click-Through Rate</div>
            <div class="insight-value">${ctr}%</div>
        </div>
        <div class="insight-item">
            <div class="insight-label">Projected Monthly Traffic</div>
            <div class="insight-value">${estimatedTraffic.toLocaleString()} visitors</div>
        </div>
        <div class="insight-item">
            <div class="insight-label">Estimated Conversions (${conversionRate}% CVR)</div>
            <div class="insight-value">${estimatedConversions.toLocaleString()} conversions/month</div>
        </div>
        <div class="insight-item">
            <div class="insight-label">Keyword Difficulty</div>
            <div class="insight-value">${position <= 3 ? 'High' : position <= 7 ? 'Medium' : 'Low'} Competition</div>
        </div>
    `;
}

// Screenshot functionality
screenshotBtn.addEventListener('click', function() {
    const serpElement = document.getElementById('serpSimulation');

    screenshotBtn.textContent = '📸 Generating...';
    screenshotBtn.disabled = true;

    html2canvas(serpElement, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true
    }).then(canvas => {
        // Convert to blob and download
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `serp-prediction-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            screenshotBtn.textContent = '📸 Take Screenshot';
            screenshotBtn.disabled = false;
        });
    }).catch(err => {
        console.error('Screenshot failed:', err);
        screenshotBtn.textContent = '📸 Take Screenshot';
        screenshotBtn.disabled = false;
        alert('Screenshot failed. Please try again.');
    });
});

// Share functionality
shareBtn.addEventListener('click', function() {
    const url = window.location.href;
    const keyword = searchQuery.textContent;
    const text = `Check out my predicted Google ranking for "${keyword}"! 🚀`;

    if (navigator.share) {
        navigator.share({
            title: 'My Google SERP Prediction',
            text: text,
            url: url
        }).catch(err => {
            if (err.name !== 'AbortError') {
                fallbackShare(text, url);
            }
        });
    } else {
        fallbackShare(text, url);
    }
});

// Fallback share functionality
function fallbackShare(text, url) {
    const shareText = `${text}\n\n${url}`;

    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).then(() => {
            alert('✅ Share text copied to clipboard!');
        }).catch(() => {
            showShareModal(shareText);
        });
    } else {
        showShareModal(shareText);
    }
}

// Show share modal
function showShareModal(text) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 30px;
        border-radius: 15px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        z-index: 1000;
        max-width: 500px;
    `;

    modal.innerHTML = `
        <h3 style="margin-bottom: 15px;">Share Your Results</h3>
        <textarea readonly style="width: 100%; height: 100px; padding: 10px; border: 2px solid #e0e0e0; border-radius: 8px; margin-bottom: 15px;">${text}</textarea>
        <button onclick="this.parentElement.remove()" style="padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer;">Close</button>
    `;

    document.body.appendChild(modal);
    modal.querySelector('textarea').select();
}

// New search functionality
newSearchBtn.addEventListener('click', function() {
    resultsSection.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    serpForm.reset();
});

// Add some interactivity to search results
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('result-title')) {
        e.preventDefault();
        const title = e.target.textContent;
        console.log(`Clicked on: ${title}`);
    }
});

// Initialize
console.log('🔥 Google SERP Simulator loaded successfully!');
console.log('Ready to predict your future rankings...');
