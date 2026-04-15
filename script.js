// Carousel functionality removed - now shows all images via CSS

// Category links
document.querySelectorAll('.categories a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const fullText = link.textContent;
        const category = fullText.replace(/^[^\w\s&]+/, '').trim(); // Remove leading emoji
        let searchTerm = category.toLowerCase();
        if (searchTerm === 'for you') {
            searchTerm = 'electronics';
        }
        document.getElementById('search-input').value = searchTerm;
        document.getElementById('search-btn').click();
    });
});

// Cart button
document.getElementById('cart-btn').addEventListener('click', () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty!');
    } else {
        let message = 'Your Cart:\n\n';
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name} - ₹${item.price}\n`;
        });
        alert(message);
    }
});

// Load trending and deals on page load
window.addEventListener('load', () => {
    loadSection('trending-grid', 'electronics');
    loadSection('deals-grid', 'phone');
    loadCategoryDeals('mobiles-deals', 'phone');
    loadCategoryDeals('fashion-deals', 'fashion');
    loadCategoryDeals('home-deals', 'home');
    loadCategoryDeals('beauty-deals', 'beauty');
    loadTrendingDeals();
    loadFavorites();
    startCountdown();
    loadRecentSearches();
});

function loadSection(gridId, query) {
    fetch(`/search?q=${encodeURIComponent(query)}`)
    .then(response => response.json())
    .then(data => {
        const grid = document.getElementById(gridId);
        grid.innerHTML = '';
        data.results.slice(0, 8).forEach(product => {  // Limit to 8
            const discount = Math.floor(Math.random() * 40) + 10;
            const card = gridId === 'deal-grid' ? createDealCard(product, discount) : createProductCard(product, discount);
            grid.appendChild(card);
        });
    })
    .catch(error => console.error('Error loading section:', error));
}

function createProductCard(product, discount) {
    const card = document.createElement('div');
    card.className = 'product-card';
    const specsHtml = product.specs ? product.specs.map(spec => `<li>${spec}</li>`).join('') : '';
    const featuresHtml = product.features ? product.features.map(feature => `<span class="feature">${feature}</span>`).join('') : '';

    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjIwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4='">
        <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="product-price">₹${product.price}</div>
            <div class="discount">${discount}% off</div>
            <div class="platform">${product.platform}</div>
            <div class="product-features">${featuresHtml}</div>
            <div class="product-highlights">
                <h4>Product Highlights</h4>
                <ul class="specs-list">${specsHtml}</ul>
            </div>
            <div class="card-buttons">
                <button class="view-btn">View on Store</button>
                <button class="cart-btn">Add to Cart</button>
            </div>
        </div>
    `;

    const viewBtn = card.querySelector('.view-btn');
    const cartBtn = card.querySelector('.cart-btn');
    viewBtn.addEventListener('click', () => window.open(product.link, '_blank'));
    cartBtn.addEventListener('click', () => addToCart(product.name, product.price, product.image));

    return card;
}

let currentResults = [];

// Search functionality
document.getElementById('search-btn').addEventListener('click', function() {
    const query = document.getElementById('search-input').value.trim();
    console.log('Search query:', query);
    if (!query) {
        alert('Please enter a search query');
        return;
    }
    
    fetch(`/search?q=${encodeURIComponent(query)}`)
    .then(response => {
        console.log('Response status:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('Data received:', data);
        currentResults = data.results;
        applyFilters();
        addToRecentSearches(query);
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error fetching products. Check console for details.');
    });
});

// Filters
document.getElementById('apply-filters').addEventListener('click', applyFilters);

function applyFilters() {
    const minPrice = parseInt(document.getElementById('min-price').value) || 0;
    const maxPrice = parseInt(document.getElementById('max-price').value) || Infinity;
    
    const filtered = currentResults.filter(product => product.price >= minPrice && product.price <= maxPrice);
    
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';
    if (filtered.length > 0) {
        filtered.forEach(product => {
            const discount = Math.floor(Math.random() * 40) + 10;
            const card = createProductCard(product, discount);
            grid.appendChild(card);
        });
    } else {
        grid.innerHTML = '<p>No products found matching the filters.</p>';
    }
}

// Cart
function addToCart(name, price, image) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ name, price, image });
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Added to cart!');
}

// Recent searches
function addToRecentSearches(query) {
    let recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
    if (!recent.includes(query)) {
        recent.unshift(query);
        recent = recent.slice(0, 5);  // Keep last 5
        localStorage.setItem('recentSearches', JSON.stringify(recent));
    }
    loadRecentSearches();
}

function loadRecentSearches() {
    const recent = JSON.parse(localStorage.getItem('recentSearches')) || [];
    const list = document.getElementById('recent-list');
    list.innerHTML = '';
    recent.forEach(item => {
        const div = document.createElement('div');
        div.className = 'recent-item';
        div.textContent = item;
        div.addEventListener('click', () => {
            document.getElementById('search-input').value = item;
            document.getElementById('search-btn').click();
        });
        list.appendChild(div);
    });
}

// New functions for deals
function createDealCard(product, discount) {
    const card = document.createElement('div');
    card.className = 'deal-card';
    const originalPrice = Math.round(product.price / (1 - discount / 100));
    card.innerHTML = `
        <div class="discount-badge">${discount}% OFF</div>
        <div class="limited-time">Limited Time</div>
        <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjIwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4='">
        <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="original-price">₹${originalPrice}</div>
            <div class="discounted-price">₹${product.price}</div>
            <div class="platform">${product.platform}</div>
            <div class="card-buttons">
                <button class="view-btn">View on Store</button>
                <button class="cart-btn">Add to Cart</button>
            </div>
        </div>
    `;

    const viewBtn = card.querySelector('.view-btn');
    const cartBtn = card.querySelector('.cart-btn');
    viewBtn.addEventListener('click', () => window.open(product.link, '_blank'));
    cartBtn.addEventListener('click', () => addToCart(product.name, product.price, product.image));

    return card;
}

function loadCategoryDeals(gridId, query) {
    fetch(`/search?q=${encodeURIComponent(query)}`)
    .then(response => response.json())
    .then(data => {
        const grid = document.getElementById(gridId);
        grid.innerHTML = '';
        data.results.slice(0, 4).forEach(product => {  // 4 products per category
            const discount = Math.floor(Math.random() * 30) + 20;
            const card = createMiniProductCard(product, discount);
            grid.appendChild(card);
        });
    })
    .catch(error => console.error('Error loading category deals:', error));
}

function createMiniProductCard(product, discount) {
    const card = document.createElement('div');
    card.className = 'mini-product-card';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <div class="mini-info">
            <div class="mini-name">${product.name.substring(0, 20)}...</div>
            <div class="mini-price">₹${product.price}</div>
            <div class="mini-discount">${discount}% off</div>
        </div>
    `;
    return card;
}

function loadTrendingDeals() {
    fetch(`/search?q=electronics`)
    .then(response => response.json())
    .then(data => {
        const carousel = document.getElementById('trending-deals-carousel');
        carousel.innerHTML = '';
        data.results.slice(0, 10).forEach(product => {
            const discount = Math.floor(Math.random() * 50) + 10;
            const item = createTrendingItem(product, discount);
            carousel.appendChild(item);
        });
    })
    .catch(error => console.error('Error loading trending deals:', error));
}

function createTrendingItem(product, discount) {
    const item = document.createElement('div');
    item.className = 'trending-item';
    item.innerHTML = `
        <div class="discount">${discount}%</div>
        <img src="${product.image}" alt="${product.name}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjIwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4='">
        <div class="info">
            <div class="name">${product.name.substring(0, 25)}...</div>
            <div class="price">₹${product.price}</div>
            <button class="add-to-cart-btn">Add to Cart</button>
        </div>
    `;

    const cartBtn = item.querySelector('.add-to-cart-btn');
    cartBtn.addEventListener('click', () => addToCart(product.name, product.price, product.image));

    return item;
}

function loadFavorites() {
    fetch(`/search?q=fashion`)
    .then(response => response.json())
    .then(data => {
        const grid = document.getElementById('favorites-grid');
        grid.innerHTML = '';
        data.results.slice(0, 6).forEach(product => {
            const rating = (Math.random() * 1 + 4).toFixed(1);
            const card = createFavoriteCard(product, rating);
            grid.appendChild(card);
        });
    })
    .catch(error => console.error('Error loading favorites:', error));
}

function createFavoriteCard(product, rating) {
    const card = document.createElement('div');
    card.className = 'favorite-card';
    card.innerHTML = `
        <div class="rating">★ ${rating}</div>
        <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjIwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSI+SW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4='">
        <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="product-price">₹${product.price}</div>
            <div class="platform">${product.platform}</div>
            <div class="card-buttons">
                <button class="view-btn">View on Store</button>
                <button class="cart-btn">Add to Cart</button>
            </div>
        </div>
    `;

    const viewBtn = card.querySelector('.view-btn');
    const cartBtn = card.querySelector('.cart-btn');
    viewBtn.addEventListener('click', () => window.open(product.link, '_blank'));
    cartBtn.addEventListener('click', () => addToCart(product.name, product.price, product.image));

    return card;
}

function startCountdown() {
    let timeLeft = 2 * 60 * 60 + 15 * 60 + 30; // 2 hours 15 minutes 30 seconds
    const countdownElement = document.getElementById('countdown');

    const timer = setInterval(() => {
        const hours = Math.floor(timeLeft / 3600);
        const minutes = Math.floor((timeLeft % 3600) / 60);
        const seconds = timeLeft % 60;

        countdownElement.textContent = `Ends in ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (timeLeft <= 0) {
            clearInterval(timer);
            countdownElement.textContent = 'Sale Ended!';
        }
        timeLeft--;
    }, 1000);
}