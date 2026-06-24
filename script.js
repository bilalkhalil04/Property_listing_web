// ============================================
// WEALTHOME - Complete JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // ============================================
    // 1. MOBILE NAVBAR TOGGLE
    // ============================================
    const toggleBtn = document.querySelector('[data-toggle]');
    const navbar = document.querySelector('[data-navbar]');

    if (toggleBtn && navbar) {
        toggleBtn.addEventListener('click', function() {
            navbar.classList.toggle('active');
            this.classList.toggle('active');
        });

        document.addEventListener('click', function(e) {
            if (navbar.classList.contains('active') &&
                !navbar.contains(e.target) &&
                !toggleBtn.contains(e.target)) {
                navbar.classList.remove('active');
                toggleBtn.classList.remove('active');
            }
        });
    }

    // ============================================
    // 2. HEADER SCROLL EFFECT
    // ============================================
    const header = document.querySelector('.header');

    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ============================================
    // 3. PRICE CHANGER - Buy/Sell/Rent Tabs
    // ============================================
    const tabs = document.querySelectorAll('[data-tabs] .tab');
    const propertyCards = document.querySelectorAll('[data-property]');
    
    // Store original prices for each property
    const propertyData = [];
    
    propertyCards.forEach(card => {
        const priceElement = card.querySelector('.property-price');
        // Remove $ and K, then convert to number
        const priceText = priceElement.textContent.replace('$', '').replace('K', '').replace(',', '');
        const originalPrice = parseFloat(priceText);
        
        propertyData.push({
            element: priceElement,
            buyPrice: originalPrice,
            sellPrice: Math.round(originalPrice * 0.92 * 10) / 10, // 8% less, rounded to 1 decimal
            rentPrice: Math.round((originalPrice * 0.008) * 10) / 10, // 0.8% monthly rent
            card: card
        });
    });
    
    function updatePrices(tab) {
        propertyData.forEach(data => {
            let newPrice = data.buyPrice;
            let suffix = 'K';
            
            if (tab === 'Sell') {
                newPrice = data.sellPrice;
                suffix = 'K';
            } else if (tab === 'Rent') {
                newPrice = data.rentPrice;
                suffix = 'K/mo';
                // If rent is less than 1K, show without K
                if (newPrice < 1) {
                    suffix = '/mo';
                    newPrice = Math.round(newPrice * 1000);
                }
            }
            
            // Format the price with $ and K
            let formattedPrice = '$' + newPrice.toLocaleString();
            if (suffix) {
                formattedPrice += suffix;
            }
            
            data.element.textContent = formattedPrice;
        });
    }
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const selectedTab = this.textContent.trim();
            updatePrices(selectedTab);
            
            const searchInput = document.querySelector('.search-item input');
            if (searchInput) {
                if (selectedTab === 'Buy') {
                    searchInput.placeholder = 'Search homes for sale...';
                } else if (selectedTab === 'Sell') {
                    searchInput.placeholder = 'Enter your property address...';
                } else if (selectedTab === 'Rent') {
                    searchInput.placeholder = 'Search rental properties...';
                }
            }
            
            showNotification(`Switched to ${selectedTab} mode`);
        });
    });

    // ============================================
    // 4. FAVORITE BUTTON
    // ============================================
    const favButtons = document.querySelectorAll('[data-favorite]');

    favButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            
            if (this.classList.contains('liked')) {
                this.classList.remove('liked');
                showNotification('Removed from favorites');
            } else {
                this.classList.add('liked');
                showNotification('Added to favorites! ❤️');
            }
        });
    });

    // ============================================
    // 5. SEARCH FUNCTIONALITY - FIXED
    // ============================================
    const searchBtn = document.querySelector('[data-search]');
    const searchInput = document.querySelector('.search-item input');
    const propertyTypeSelect = document.querySelector('.search-item select:first-of-type');
    const propertyCategorySelect = document.querySelector('.search-item select:last-of-type');

    function performSearch() {
        // Get search values
        const location = searchInput ? searchInput.value.trim() : '';
        const propertyType = propertyTypeSelect ? propertyTypeSelect.value : 'Any';
        const category = propertyCategorySelect ? propertyCategorySelect.value : 'Any';
        const activeTab = document.querySelector('[data-tabs] .tab.active')?.textContent.trim() || 'Buy';
        
        // Get all property cards
        const cards = document.querySelectorAll('[data-property]');
        let foundCount = 0;
        
        // If search is empty, show all properties
        if (!location && propertyType === 'Property type' && category === 'Any') {
            cards.forEach(card => {
                card.style.display = 'block';
                foundCount = cards.length;
            });
            showNotification(`Showing all ${foundCount} properties`);
            return;
        }
        
        // Filter properties
        cards.forEach(card => {
            const title = card.querySelector('.property-title')?.textContent.toLowerCase() || '';
            const address = card.querySelector('.property-address')?.textContent.toLowerCase() || '';
            const searchTerm = location.toLowerCase();
            
            let matches = true;
            
            // Filter by location
            if (location) {
                matches = matches && (title.includes(searchTerm) || address.includes(searchTerm));
            }
            
            // Filter by property type (if not "Any" or "Property type")
            if (propertyType && propertyType !== 'Any' && propertyType !== 'Property type') {
                // Check if property type matches (you can add data attributes to cards for this)
                // For now, we'll just show all if type is selected
                // You can enhance this by adding data-type attributes to property cards
            }
            
            // Show/hide card
            if (matches) {
                card.style.display = 'block';
                foundCount++;
            } else {
                card.style.display = 'none';
            }
        });
        
        // Show search results notification
        if (foundCount === 0) {
            showNotification(`No properties found${location ? ' for "' + location + '"' : ''}. Try adjusting your search.`);
        } else {
            const locationMsg = location ? ' for "' + location + '"' : '';
            showNotification(`Found ${foundCount} ${activeTab} properties${locationMsg}`);
        }
    }

    // Search button click
    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            performSearch();
        });
    }

    // Enter key on search input
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }

    // Real-time search (optional - uncomment if you want live search)
    // if (searchInput) {
    //     searchInput.addEventListener('input', function() {
    //         if (this.value.length > 2 || this.value.length === 0) {
    //             performSearch();
    //         }
    //     });
    // }

    // Clear search functionality (optional)
    // Add a clear button if you want

    // ============================================
    // 6. VIDEO PLAY BUTTON
    // ============================================
    const videoContainer = document.querySelector('[data-video]');
    const playBtn = videoContainer?.querySelector('.play-btn');

    if (playBtn && videoContainer) {
        playBtn.addEventListener('click', function() {
            const currentContent = videoContainer.innerHTML;
            const videoHTML = `
                <div style="
                    width: 100%;
                    height: 100%;
                    background: #0a1a1a;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    flex-direction: column;
                    gap: 16px;
                    border-radius: 40px;
                ">
                    <span class="material-symbols-rounded" style="font-size: 64px; color: #0b6e4f;">play_circle</span>
                    <span style="font-weight: 600; font-size: 1.1rem;">Now Playing: Property Tour</span>
                    <button onclick="this.parentElement.parentElement.innerHTML = \`${currentContent.replace(/`/g, '\\`')}\`" 
                            style="
                                background: white;
                                border: none;
                                padding: 8px 20px;
                                border-radius: 40px;
                                font-weight: 600;
                                cursor: pointer;
                                margin-top: 8px;
                                font-family: 'Montserrat', sans-serif;
                            ">
                        Close Video
                    </button>
                </div>
            `;

            videoContainer.innerHTML = videoHTML;
            showNotification('▶️ Video is now playing');
        });
    }

    // ============================================
    // 7. NOTIFICATION SYSTEM
    // ============================================
    function showNotification(message) {
        const existing = document.querySelector('.notification-toast');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'notification-toast';
        notification.innerHTML = `
            <span style="flex: 1;">${message}</span>
            <button onclick="this.parentElement.remove()">✕</button>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideDown 0.3s ease';
                setTimeout(() => {
                    if (notification.parentElement) notification.remove();
                }, 300);
            }
        }, 3000);
    }

    // ============================================
    // 8. PROPERTY CARD CLICK
    // ============================================
    propertyCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.closest('[data-favorite]')) return;

            const title = this.querySelector('.property-title')?.textContent || 'Property';
            const price = this.querySelector('.property-price')?.textContent || '';
            showNotification(`Viewing: ${title} - ${price}`);
        });
    });

    // ============================================
    // 9. SMOOTH SCROLL FOR LINKS
    // ============================================
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // ============================================
    // 10. RESET SEARCH (optional - add a reset button)
    // ============================================
    // You can add a reset button in your HTML and use this:
     function resetSearch() {
         if (searchInput) searchInput.value = '';
         if (propertyTypeSelect) propertyTypeSelect.value = 'Property type';
         if (propertyCategorySelect) propertyCategorySelect.value = 'Any';
         performSearch();
     }

    // ============================================
    // 11. CONSOLE WELCOME
    // ============================================
    console.log('%c🏠 Wealthome Real Estate', 'font-size: 24px; font-weight: bold; color: #0b6e4f;');
    console.log('%cFind your dream home today!', 'font-size: 14px; color: #1e2a2a;');
});