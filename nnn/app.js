// ==========================================
// MLBB Wiki - Application JavaScript
// Data from MLBB-API GitHub Repository
// ==========================================

// API Endpoints
const API_BASE = 'https://raw.githubusercontent.com/p3hndrx/MLBB-API/main/v1';
const API_ENDPOINTS = {
    heroes: `${API_BASE}/hero-meta-final.json`,
    items: `${API_BASE}/item-meta-final.json`,
    emblems: `${API_BASE}/emblem-meta-final.json`
};

// Application State
const state = {
    heroes: [],
    items: [],
    emblems: [],
    currentPage: 'home',
    filters: {
        heroClass: 'all',
        heroLane: 'all',
        itemCategory: 'all',
        itemTier: 'all',
        emblemRole: 'all'
    },
    searchQuery: '',
    gridSize: 'medium' // small, medium, large
};

// ==========================================
// DATA FETCHING
// ==========================================

async function fetchData() {
    try {
        showLoading();

        const [heroesRes, itemsRes, emblemsRes] = await Promise.all([
            fetch(API_ENDPOINTS.heroes),
            fetch(API_ENDPOINTS.items),
            fetch(API_ENDPOINTS.emblems)
        ]);

        const heroesData = await heroesRes.json();
        const itemsData = await itemsRes.json();
        const emblemsData = await emblemsRes.json();

        state.heroes = heroesData.data.filter(h => h.hero_name !== 'None');
        state.items = itemsData.data;
        state.emblems = emblemsData.data;

        console.log('Data loaded:', {
            heroes: state.heroes.length,
            items: state.items.length,
            emblems: state.emblems.length
        });

        hideLoading();
        navigateToPage(state.currentPage);
    } catch (error) {
        console.error('Error fetching data:', error);
        showError('Failed to load data. Please refresh the page.');
    }
}

function showLoading() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>Loading MLBB data...</p>
        </div>
    `;
}

function hideLoading() {
    // Loading will be replaced by page content
}

function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="loading">
            <p style="color: var(--color-accent);">⚠️ ${message}</p>
        </div>
    `;
}

// ==========================================
// ROUTING & NAVIGATION
// ==========================================

function navigateToPage(page, id = null) {
    state.currentPage = page;

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });

    // Render appropriate page
    const app = document.getElementById('app');

    switch (page) {
        case 'home':
            renderHomePage(app);
            break;
        case 'heroes':
            if (id) {
                renderHeroDetail(app, id);
            } else {
                renderHeroesPage(app);
            }
            break;
        case 'items':
            if (id) {
                renderItemDetail(app, id);
            } else {
                renderItemsPage(app);
            }
            break;
        case 'emblems':
            if (id) {
                renderEmblemDetail(app, id);
            } else {
                renderEmblemsPage(app);
            }
            break;
        case 'guide':
            renderGuidePage(app);
            break;
        default:
            renderHomePage(app);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// HOME PAGE
// ==========================================

function renderHomePage(container) {
    const html = `
        <div class="page-header">
            <h1 class="page-title">Mobile Legends: Bang Bang Wiki</h1>
            <p class="page-description">
                Your comprehensive database for heroes, items, and emblems. 
                Explore detailed stats, abilities, and build recommendations.
            </p>
        </div>

        <div class="stats-dashboard">
            <div class="stat-card">
                <div class="stat-card-value">${state.heroes.length}</div>
                <div class="stat-card-label">Heroes</div>
            </div>
            <div class="stat-card">
                <div class="stat-card-value">${state.items.length}</div>
                <div class="stat-card-label">Items</div>
            </div>
            <div class="stat-card">
                <div class="stat-card-value">${state.emblems.length}</div>
                <div class="stat-card-label">Emblems</div>
            </div>
        </div>

        <div class="grid grid-large">
            <div class="card" onclick="navigateToPage('heroes')">
                <h3>⚔️ Heroes</h3>
                <p>Browse all ${state.heroes.length} heroes with detailed stats, skills, and specialties.</p>
            </div>
            <div class="card" onclick="navigateToPage('items')">
                <h3>🛡️ Items</h3>
                <p>Explore ${state.items.length} items with stats, costs, and unique passives.</p>
            </div>
            <div class="card" onclick="navigateToPage('emblems')">
                <h3>💎 Emblems</h3>
                <p>Discover ${state.emblems.length} emblem sets and their modifiers.</p>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

// ==========================================
// VIEW CONTROLS HELPER
// ==========================================

function renderViewControls() {
    return `
        <div class="view-controls">
            <span class="view-controls-label">View:</span>
            <button class="view-btn ${state.gridSize === 'small' ? 'active' : ''}" onclick="setGridSize('small')">Small</button>
            <button class="view-btn ${state.gridSize === 'medium' ? 'active' : ''}" onclick="setGridSize('medium')">Medium</button>
            <button class="view-btn ${state.gridSize === 'large' ? 'active' : ''}" onclick="setGridSize('large')">Large</button>
        </div>
    `;
}

function setGridSize(size) {
    state.gridSize = size;
    // Re-render current page
    navigateToPage(state.currentPage);
}

function getGridClass() {
    const sizeMap = {
        'small': 'grid-small',
        'medium': 'grid-medium',
        'large': 'grid-large-view'
    };
    return sizeMap[state.gridSize] || 'grid-medium';
}

// ==========================================
// HEROES PAGE
// ==========================================

function renderHeroesPage(container) {
    const classes = ['all', 'Tank', 'Fighter', 'Assassin', 'Mage', 'Marksman', 'Support'];
    const lanes = ['all', 'gold lane', 'mid lane', 'exp lane', 'jungle', 'roam'];

    let filteredHeroes = state.heroes;

    // Apply filters
    if (state.filters.heroClass !== 'all') {
        filteredHeroes = filteredHeroes.filter(h => h.class === state.filters.heroClass);
    }
    if (state.filters.heroLane !== 'all') {
        filteredHeroes = filteredHeroes.filter(h =>
            h.laning && h.laning.some(lane => lane.toLowerCase() === state.filters.heroLane.toLowerCase())
        );
    }
    if (state.searchQuery) {
        filteredHeroes = filteredHeroes.filter(h =>
            h.hero_name.toLowerCase().includes(state.searchQuery.toLowerCase())
        );
    }

    const html = `
        <div class="page-header">
            <h1 class="page-title">Heroes</h1>
            <p class="page-description">Browse all Mobile Legends heroes</p>
        </div>

        <div class="filter-bar">
            <div class="filter-group">
                <span class="filter-label">Class:</span>
                ${classes.map(c => `
                    <button class="filter-btn ${state.filters.heroClass === c ? 'active' : ''}" 
                            onclick="filterHeroes('class', '${c}')">
                        ${c === 'all' ? 'All' : c}
                    </button>
                `).join('')}
            </div>
            <div class="filter-group">
                <span class="filter-label">Lane:</span>
                ${lanes.map(l => `
                    <button class="filter-btn ${state.filters.heroLane === l ? 'active' : ''}" 
                            onclick="filterHeroes('lane', '${l}')">
                        ${l === 'all' ? 'All' : l.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </button>
                `).join('')}
            </div>
            ${renderViewControls()}
        </div>

        <div class="grid ${getGridClass()}">
            ${filteredHeroes.map(hero => renderHeroCard(hero)).join('')}
        </div>

        ${filteredHeroes.length === 0 ? '<p class="text-center">No heroes found matching your filters.</p>' : ''}
    `;

    container.innerHTML = html;
}

function renderHeroCard(hero) {
    const roleClass = hero.class ? `badge-${hero.class.toLowerCase()}` : 'badge-support';

    return `
        <div class="card hero-card" onclick="navigateToPage('heroes', '${hero.uid}')">
            <img src="${hero.portrait || 'https://via.placeholder.com/300x300?text=' + hero.hero_name}" 
                 alt="${hero.hero_name}" 
                 class="hero-portrait"
                 onerror="this.src='https://via.placeholder.com/300x300?text=${hero.hero_name}'">
            <div class="hero-info">
                <h3 class="hero-name">${hero.hero_name}</h3>
                <p class="hero-class">${hero.class || 'Unknown'}</p>
                <div class="hero-roles">
                    ${hero.speciality && hero.speciality.length > 0
            ? hero.speciality.map(s => `<span class="badge ${roleClass}">${s}</span>`).join('')
            : ''}
                </div>
            </div>
        </div>
    `;
}

function filterHeroes(type, value) {
    if (type === 'class') {
        state.filters.heroClass = value;
    } else if (type === 'lane') {
        state.filters.heroLane = value;
    }
    renderHeroesPage(document.getElementById('app'));
}

// ==========================================
// HERO DETAIL PAGE
// ==========================================

function renderHeroDetail(container, heroId) {
    const hero = state.heroes.find(h => h.uid === heroId);

    if (!hero) {
        container.innerHTML = '<p>Hero not found.</p>';
        return;
    }

    const roleClass = hero.class ? `badge-${hero.class.toLowerCase()}` : 'badge-support';

    const html = `
        <button class="back-btn" onclick="navigateToPage('heroes')">
            ← Back to Heroes
        </button>

        <div class="detail-page">
            <div class="detail-header">
                <img src="${hero.portrait || 'https://via.placeholder.com/200x200?text=' + hero.hero_name}" 
                     alt="${hero.hero_name}" 
                     class="detail-image"
                     onerror="this.src='https://via.placeholder.com/200x200?text=${hero.hero_name}'">
                <div class="detail-info">
                    <h1 class="detail-title">${hero.hero_name}</h1>
                    <p class="detail-subtitle">${hero.class || 'Unknown Class'}</p>
                    <div class="hero-roles">
                        ${hero.speciality && hero.speciality.length > 0
            ? hero.speciality.map(s => `<span class="badge ${roleClass}">${s}</span>`).join('')
            : ''}
                    </div>
                    ${hero.laning && hero.laning.length > 0 ? `
                        <p class="mt-1"><strong>Lanes:</strong> ${hero.laning.join(', ')}</p>
                    ` : ''}
                    ${hero.release_year ? `
                        <p><strong>Release Year:</strong> ${hero.release_year}</p>
                    ` : ''}
                </div>
            </div>

            ${hero.skills && hero.skills.length > 0 ? `
                <div class="detail-section">
                    <h3>Skills</h3>
                    <div class="skill-list">
                        ${hero.skills.map(skill => renderSkill(skill)).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    container.innerHTML = html;
}

function renderSkill(skill) {
    const typeColors = {
        passive: 'var(--color-accent)',
        active: 'var(--color-primary)'
    };

    return `
        <div class="skill-item">
            <div class="skill-header">
                <div class="skill-icon" style="border-color: ${typeColors[skill.type] || 'var(--color-primary)'}">
                    ${skill.type === 'passive' ? '⚡' : '🎯'}
                </div>
                <div>
                    <div class="skill-name">${skill.skill_name}</div>
                    <div class="skill-type">${skill.type}</div>
                    ${skill.cooldown && skill.cooldown !== 'null' ? `
                        <div class="skill-type">Cooldown: ${skill.cooldown}s</div>
                    ` : ''}
                </div>
            </div>
            <div class="skill-description">
                ${skill.description ? skill.description.substring(0, 300) + (skill.description.length > 300 ? '...' : '') : 'No description available.'}
            </div>
        </div>
    `;
}

// ==========================================
// ITEMS PAGE
// ==========================================

function renderItemsPage(container) {
    const categories = ['all', 'Attack', 'Defense', 'Magic', 'Movement', 'Jungle'];
    const tiers = ['all', '1', '2', '3'];

    let filteredItems = state.items;

    // Apply filters
    if (state.filters.itemCategory !== 'all') {
        filteredItems = filteredItems.filter(i => i.item_category === state.filters.itemCategory);
    }
    if (state.filters.itemTier !== 'all') {
        filteredItems = filteredItems.filter(i => i.item_tier === state.filters.itemTier);
    }
    if (state.searchQuery) {
        filteredItems = filteredItems.filter(i =>
            i.item_name.toLowerCase().includes(state.searchQuery.toLowerCase())
        );
    }

    const html = `
        <div class="page-header">
            <h1 class="page-title">Items</h1>
            <p class="page-description">Browse all Mobile Legends items</p>
        </div>

        <div class="filter-bar">
            <div class="filter-group">
                <span class="filter-label">Category:</span>
                ${categories.map(c => `
                    <button class="filter-btn ${state.filters.itemCategory === c ? 'active' : ''}" 
                            onclick="filterItems('category', '${c}')">
                        ${c === 'all' ? 'All' : c}
                    </button>
                `).join('')}
            </div>
            <div class="filter-group">
                <span class="filter-label">Tier:</span>
                ${tiers.map(t => `
                    <button class="filter-btn ${state.filters.itemTier === t ? 'active' : ''}" 
                            onclick="filterItems('tier', '${t}')">
                        ${t === 'all' ? 'All' : 'Tier ' + t}
                    </button>
                `).join('')}
            </div>
            ${renderViewControls()}
        </div>

        <div class="grid ${getGridClass()}">
            ${filteredItems.map(item => renderItemCard(item)).join('')}
        </div>

        ${filteredItems.length === 0 ? '<p class="text-center">No items found matching your filters.</p>' : ''}
    `;

    container.innerHTML = html;
}

function renderItemCard(item) {
    const itemData = item.data && item.data[0] ? item.data[0] : {};
    const cost = itemData.cost || 'N/A';

    return `
        <div class="card item-card" onclick="navigateToPage('items', '${item.id}')">
            <div class="item-icon">
                ${getItemIcon(item.item_category)}
            </div>
            <div class="item-info">
                <h3 class="item-name">${item.item_name}</h3>
                <p class="item-cost">💰 ${cost} Gold</p>
                <p class="item-category">${item.item_category} • Tier ${item.item_tier}</p>
            </div>
        </div>
    `;
}

function getItemIcon(category) {
    const icons = {
        'Attack': '⚔️',
        'Defense': '🛡️',
        'Magic': '🔮',
        'Movement': '👟',
        'Jungle': '🌲'
    };
    return icons[category] || '📦';
}

function filterItems(type, value) {
    if (type === 'category') {
        state.filters.itemCategory = value;
    } else if (type === 'tier') {
        state.filters.itemTier = value;
    }
    renderItemsPage(document.getElementById('app'));
}

// ==========================================
// ITEM DETAIL PAGE
// ==========================================

function renderItemDetail(container, itemId) {
    const item = state.items.find(i => i.id === itemId);

    if (!item) {
        container.innerHTML = '<p>Item not found.</p>';
        return;
    }

    const itemData = item.data && item.data[0] ? item.data[0] : {};
    const cost = itemData.cost || 'N/A';
    const modifiers = itemData.modifiers || [];
    const uniquePassives = itemData.unique_passive || [];

    const html = `
        <button class="back-btn" onclick="navigateToPage('items')">
            ← Back to Items
        </button>

        <div class="detail-page">
            <div class="detail-header">
                <div class="detail-image" style="display: flex; align-items: center; justify-content: center; font-size: 5rem; background: var(--color-bg-tertiary);">
                    ${getItemIcon(item.item_category)}
                </div>
                <div class="detail-info">
                    <h1 class="detail-title">${item.item_name}</h1>
                    <p class="detail-subtitle">${item.item_category} Item • Tier ${item.item_tier}</p>
                    <p class="item-cost" style="font-size: 1.5rem;">💰 ${cost} Gold</p>
                </div>
            </div>

            ${modifiers.length > 0 ? `
                <div class="detail-section">
                    <h3>Stats</h3>
                    <div class="stats-grid">
                        ${modifiers.map(mod => renderModifiers(mod)).join('')}
                    </div>
                </div>
            ` : ''}

            ${uniquePassives.length > 0 ? `
                <div class="detail-section">
                    <h3>Unique Passives</h3>
                    ${uniquePassives.map(passive => `
                        <div class="skill-item">
                            <div class="skill-name">${passive.unique_passive_name}</div>
                            <div class="skill-description">${passive.description || 'No description available.'}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;

    container.innerHTML = html;
}

function renderModifiers(modifiers) {
    return Object.entries(modifiers).map(([key, value]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        return `
            <div class="stat-item">
                <div class="stat-label">${label}</div>
                <div class="stat-value">+${value}</div>
            </div>
        `;
    }).join('');
}

// ==========================================
// EMBLEMS PAGE
// ==========================================

function renderEmblemsPage(container) {
    const roles = ['all', 'common', 'tank', 'assassin', 'mage', 'fighter', 'support', 'marksman'];

    let filteredEmblems = state.emblems;

    // Apply filters
    if (state.filters.emblemRole !== 'all') {
        filteredEmblems = filteredEmblems.filter(e =>
            e.emblem_role.toLowerCase() === state.filters.emblemRole.toLowerCase()
        );
    }
    if (state.searchQuery) {
        filteredEmblems = filteredEmblems.filter(e =>
            e.emblem_name.toLowerCase().includes(state.searchQuery.toLowerCase())
        );
    }

    const html = `
        <div class="page-header">
            <h1 class="page-title">Emblems</h1>
            <p class="page-description">Browse all Mobile Legends emblems</p>
        </div>

        <div class="filter-bar">
            <div class="filter-group">
                <span class="filter-label">Role:</span>
                ${roles.map(r => `
                    <button class="filter-btn ${state.filters.emblemRole === r ? 'active' : ''}" 
                            onclick="filterEmblems('${r}')">
                        ${r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                `).join('')}
            </div>
            ${renderViewControls()}
        </div>

        <div class="grid ${getGridClass()}">
            ${filteredEmblems.map(emblem => renderEmblemCard(emblem)).join('')}
        </div>

        ${filteredEmblems.length === 0 ? '<p class="text-center">No emblems found matching your filters.</p>' : ''}
    `;

    container.innerHTML = html;
}

function renderEmblemCard(emblem) {
    const roleClass = `badge-${emblem.emblem_role.toLowerCase()}`;

    return `
        <div class="card emblem-card" onclick="navigateToPage('emblems', '${emblem.id}')">
            <div class="emblem-icon">
                ${getEmblemIcon(emblem.emblem_role)}
            </div>
            <h3 class="emblem-name">${emblem.emblem_name}</h3>
            <p class="emblem-role">
                <span class="badge ${roleClass}">${emblem.emblem_role}</span>
            </p>
        </div>
    `;
}

function getEmblemIcon(role) {
    const icons = {
        'common': '⭐',
        'tank': '🛡️',
        'assassin': '🗡️',
        'mage': '🔮',
        'fighter': '⚔️',
        'support': '💚',
        'marksman': '🏹'
    };
    return icons[role.toLowerCase()] || '💎';
}

function filterEmblems(role) {
    state.filters.emblemRole = role;
    renderEmblemsPage(document.getElementById('app'));
}

// ==========================================
// EMBLEM DETAIL PAGE
// ==========================================

function renderEmblemDetail(container, emblemId) {
    const emblem = state.emblems.find(e => e.id === emblemId);

    if (!emblem) {
        container.innerHTML = '<p>Emblem not found.</p>';
        return;
    }

    const modifiers = emblem.modifiers && emblem.modifiers[0] ? emblem.modifiers[0] : {};
    const roleClass = `badge-${emblem.emblem_role.toLowerCase()}`;

    const html = `
        <button class="back-btn" onclick="navigateToPage('emblems')">
            ← Back to Emblems
        </button>

        <div class="detail-page">
            <div class="detail-header">
                <div class="detail-image" style="display: flex; align-items: center; justify-content: center; font-size: 6rem; background: var(--color-bg-tertiary);">
                    ${getEmblemIcon(emblem.emblem_role)}
                </div>
                <div class="detail-info">
                    <h1 class="detail-title">${emblem.emblem_name}</h1>
                    <p class="detail-subtitle">
                        <span class="badge ${roleClass}">${emblem.emblem_role}</span>
                    </p>
                </div>
            </div>

            <div class="detail-section">
                <h3>Base Modifiers</h3>
                <div class="stats-grid">
                    ${renderModifiers(modifiers)}
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

// ==========================================
// GUIDE PAGE
// ==========================================

function renderGuidePage(container) {
    const html = `
        <div class="page-header">
            <h1 class="page-title">MLBB Guide & FAQ</h1>
            <p class="page-description">Master Mobile Legends with strategies, terminologies, and meta knowledge</p>
        </div>

        <div class="guide-container">
            <!-- Call Shots Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">📢 Common Call Shots</h2>
                <div class="guide-content">
                    <div class="guide-item">
                        <h3>Turtle / Tortle</h3>
                        <p>Objective call to secure the Turtle for team gold and experience. Usually called by jungler or tank.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Lord</h3>
                        <p>Critical late-game objective. Securing Lord can turn the tide of battle and push lanes.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Push / Push Mid / Push Top / Push Bot</h3>
                        <p>Coordinate team to push a specific lane and destroy turrets.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Gank</h3>
                        <p>Surprise attack on enemy hero, usually with 2+ teammates.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Retreat / Fall Back</h3>
                        <p>Signal to withdraw from engagement or objective.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Gather / Group Up</h3>
                        <p>Call for team to assemble for team fight or objective.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Split Push</h3>
                        <p>Strategy where one or two heroes push a lane while team distracts elsewhere.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Defend / Def</h3>
                        <p>Protect turrets or base from enemy push.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Initiate / Engage</h3>
                        <p>Start a team fight, usually called by tank or fighter.</p>
                    </div>
                    <div class="guide-item">
                        <h3>Focus [Hero Name]</h3>
                        <p>Target priority call to eliminate specific enemy hero first.</p>
                    </div>
                </div>
            </div>

            <!-- Terminologies Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">📚 Essential Terminologies</h2>
                <div class="guide-content">
                    <div class="guide-grid">
                        <div class="guide-item">
                            <h3>ADC</h3>
                            <p>Attack Damage Carry - Usually marksman heroes that deal physical damage.</p>
                        </div>
                        <div class="guide-item">
                            <h3>AoE</h3>
                            <p>Area of Effect - Skills that damage multiple enemies in an area.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Buff</h3>
                            <p>Positive effect that enhances hero stats or abilities. Also refers to jungle monsters that give buffs.</p>
                        </div>
                        <div class="guide-item">
                            <h3>CC</h3>
                            <p>Crowd Control - Abilities that disable or impair enemy movement (stun, slow, freeze).</p>
                        </div>
                        <div class="guide-item">
                            <h3>CD / CDR</h3>
                            <p>Cooldown / Cooldown Reduction - Time before skill can be used again.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Core</h3>
                            <p>Main damage dealer of the team, usually jungler or gold laner.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Farm</h3>
                            <p>Killing minions and jungle monsters for gold and experience.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Feed / Feeding</h3>
                            <p>Dying repeatedly to enemy team, giving them gold and experience advantage.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Flicker</h3>
                            <p>Battle spell that allows short-distance teleport.</p>
                        </div>
                        <div class="guide-item">
                            <h3>GG</h3>
                            <p>Good Game - Said at end of match.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Hyper Carry</h3>
                            <p>Hero with extreme late-game scaling that can carry entire team.</p>
                        </div>
                        <div class="guide-item">
                            <h3>KDA</h3>
                            <p>Kill/Death/Assist ratio - Measure of performance.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Kite / Kiting</h3>
                            <p>Attacking while moving away to maintain distance from enemy.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Meta</h3>
                            <p>Most Effective Tactics Available - Current popular strategies and hero picks.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Nerf / Buff</h3>
                            <p>Nerf = weaken, Buff = strengthen (game balance changes).</p>
                        </div>
                        <div class="guide-item">
                            <h3>Poke</h3>
                            <p>Dealing damage from safe distance without full commitment.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Roam</h3>
                            <p>Moving between lanes to help teammates, usually done by support/tank.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Snowball</h3>
                            <p>Building early advantage that grows larger over time.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Squishy</h3>
                            <p>Heroes with low HP and defense (mages, marksmen).</p>
                        </div>
                        <div class="guide-item">
                            <h3>Tank</h3>
                            <p>High HP/defense hero that absorbs damage and initiates fights.</p>
                        </div>
                        <div class="guide-item">
                            <h3>TP</h3>
                            <p>Teleport - Usually referring to Arrival battle spell.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Ult</h3>
                            <p>Ultimate skill - Hero's most powerful ability.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Vision</h3>
                            <p>Map awareness and sight of enemy positions.</p>
                        </div>
                        <div class="guide-item">
                            <h3>Zone / Zoning</h3>
                            <p>Controlling an area to deny enemy access.</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Lane Roles Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">🛣️ Lane Roles & Responsibilities</h2>
                <div class="guide-content">
                    <div class="guide-item">
                        <h3>🏆 Gold Lane (Bottom)</h3>
                        <p><strong>Heroes:</strong> Marksman (ADC)</p>
                        <p><strong>Role:</strong> Farm safely, scale into late game, deal sustained damage in team fights.</p>
                        <p><strong>Priority:</strong> Farm > Objectives > Kills</p>
                    </div>
                    <div class="guide-item">
                        <h3>⚔️ EXP Lane (Top)</h3>
                        <p><strong>Heroes:</strong> Fighter, Tank</p>
                        <p><strong>Role:</strong> Solo lane, absorb pressure, split push, initiate team fights.</p>
                        <p><strong>Priority:</strong> Experience > Farm > Map Pressure</p>
                    </div>
                    <div class="guide-item">
                        <h3>🔮 Mid Lane</h3>
                        <p><strong>Heroes:</strong> Mage, Assassin</p>
                        <p><strong>Role:</strong> Wave clear, roam to help other lanes, burst damage in fights.</p>
                        <p><strong>Priority:</strong> Roaming > Farm > Objectives</p>
                    </div>
                    <div class="guide-item">
                        <h3>🌲 Jungle</h3>
                        <p><strong>Heroes:</strong> Assassin, Fighter</p>
                        <p><strong>Role:</strong> Farm jungle, gank lanes, secure objectives (Turtle/Lord), carry team.</p>
                        <p><strong>Priority:</strong> Farm > Ganks > Objectives</p>
                    </div>
                    <div class="guide-item">
                        <h3>💚 Roam (Support)</h3>
                        <p><strong>Heroes:</strong> Tank, Support</p>
                        <p><strong>Role:</strong> Protect carries, initiate fights, provide vision, set up kills.</p>
                        <p><strong>Priority:</strong> Team Support > Vision > Initiation</p>
                    </div>
                </div>
            </div>

            <!-- Strategies Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">🎯 Core Strategies</h2>
                <div class="guide-content">
                    <div class="guide-item">
                        <h3>Early Game (0-5 minutes)</h3>
                        <p>• Focus on farming and reaching level 4</p>
                        <p>• Avoid unnecessary fights</p>
                        <p>• Secure first Turtle (spawns at 2:00)</p>
                        <p>• Establish lane control</p>
                        <p>• Ward key areas for vision</p>
                    </div>
                    <div class="guide-item">
                        <h3>Mid Game (5-12 minutes)</h3>
                        <p>• Group for team fights</p>
                        <p>• Contest Turtle spawns</p>
                        <p>• Push turrets after winning fights</p>
                        <p>• Rotate to help struggling lanes</p>
                        <p>• Secure Lord if ahead (spawns at 8:00)</p>
                    </div>
                    <div class="guide-item">
                        <h3>Late Game (12+ minutes)</h3>
                        <p>• Never fight without full team</p>
                        <p>• Lord becomes critical objective</p>
                        <p>• One mistake can lose the game</p>
                        <p>• Protect carries at all costs</p>
                        <p>• Push with Lord buff for victory</p>
                    </div>
                    <div class="guide-item">
                        <h3>Team Fight Positioning</h3>
                        <p>• <strong>Front:</strong> Tank, Fighter (absorb damage, initiate)</p>
                        <p>• <strong>Mid:</strong> Assassin, Mage (burst damage, follow-up)</p>
                        <p>• <strong>Back:</strong> Marksman, Support (sustained damage, peel)</p>
                    </div>
                    <div class="guide-item">
                        <h3>Objective Priority</h3>
                        <p>1. <strong>Lord</strong> - Game-changing objective</p>
                        <p>2. <strong>Turrets</strong> - Map control and gold</p>
                        <p>3. <strong>Turtle</strong> - Team gold and experience</p>
                        <p>4. <strong>Kills</strong> - Only if safe and beneficial</p>
                    </div>
                </div>
            </div>

            <!-- Meta Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">📊 Current Meta Tips</h2>
                <div class="guide-content">
                    <div class="guide-item">
                        <h3>Popular Strategies</h3>
                        <p>• <strong>Hyper Carry:</strong> Funnel all resources into one hero (usually jungler)</p>
                        <p>• <strong>5-Man Push:</strong> Group early and push lanes together</p>
                        <p>• <strong>Split Push:</strong> Divide enemy attention with lane pressure</p>
                        <p>• <strong>Turtle Control:</strong> Secure every Turtle for gold advantage</p>
                    </div>
                    <div class="guide-item">
                        <h3>Strong Hero Types</h3>
                        <p>• <strong>Burst Mages:</strong> High damage in short time</p>
                        <p>• <strong>Mobile Assassins:</strong> Quick rotations and picks</p>
                        <p>• <strong>Tanky Fighters:</strong> Sustain in extended fights</p>
                        <p>• <strong>CC Tanks:</strong> Control team fights</p>
                    </div>
                    <div class="guide-item">
                        <h3>Item Build Tips</h3>
                        <p>• Build according to enemy composition</p>
                        <p>• Prioritize core items before luxury items</p>
                        <p>• Buy anti-heal against sustain heroes</p>
                        <p>• Get defensive items if getting focused</p>
                    </div>
                    <div class="guide-item">
                        <h3>Battle Spell Meta</h3>
                        <p>• <strong>Flicker:</strong> Universal escape/engage tool</p>
                        <p>• <strong>Retribution:</strong> Required for junglers</p>
                        <p>• <strong>Execute:</strong> Secure kills on low HP enemies</p>
                        <p>• <strong>Arrival:</strong> Global presence and split push</p>
                        <p>• <strong>Vengeance:</strong> Tank survivability</p>
                    </div>
                </div>
            </div>

            <!-- FAQ Section -->
            <div class="guide-section">
                <h2 class="guide-section-title">❓ Frequently Asked Questions</h2>
                <div class="guide-content">
                    <div class="guide-item">
                        <h3>How do I climb ranks faster?</h3>
                        <p>• Master 2-3 heroes per role</p>
                        <p>• Focus on objectives over kills</p>
                        <p>• Communicate with team</p>
                        <p>• Watch replays to learn from mistakes</p>
                        <p>• Play during peak hours for better matchmaking</p>
                    </div>
                    <div class="guide-item">
                        <h3>What's the best role for beginners?</h3>
                        <p>Start with <strong>Tank</strong> or <strong>Support</strong>. These roles teach map awareness, positioning, and team play without requiring mechanical skill. Marksman is also good for learning farming and positioning.</p>
                    </div>
                    <div class="guide-item">
                        <h3>When should I take Lord?</h3>
                        <p>• After winning a team fight (3+ enemies dead)</p>
                        <p>• When you have number advantage</p>
                        <p>• When enemy jungler is dead (can't steal)</p>
                        <p>• Late game when Lord can end the game</p>
                    </div>
                    <div class="guide-item">
                        <h3>How do I counter fed enemies?</h3>
                        <p>• Group as 5, never fight alone</p>
                        <p>• Build defensive items</p>
                        <p>• Focus on farming and catching up</p>
                        <p>• Bait them into bad fights near turrets</p>
                        <p>• Wait for their mistakes</p>
                    </div>
                    <div class="guide-item">
                        <h3>What are the most important skills?</h3>
                        <p>1. <strong>Map Awareness:</strong> Always check minimap</p>
                        <p>2. <strong>Positioning:</strong> Stay safe while dealing damage</p>
                        <p>3. <strong>Farming:</strong> Consistent gold income</p>
                        <p>4. <strong>Communication:</strong> Coordinate with team</p>
                        <p>5. <strong>Decision Making:</strong> When to fight/retreat</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

// ==========================================
// SEARCH FUNCTIONALITY
// ==========================================

function setupSearch() {
    const searchInput = document.getElementById('global-search');

    searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;

        // Re-render current page with search filter
        if (state.currentPage === 'heroes') {
            renderHeroesPage(document.getElementById('app'));
        } else if (state.currentPage === 'items') {
            renderItemsPage(document.getElementById('app'));
        } else if (state.currentPage === 'emblems') {
            renderEmblemsPage(document.getElementById('app'));
        }
    });
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEventListeners() {
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateToPage(page);

            // Update URL hash
            window.location.hash = page;
        });
    });

    // Search
    setupSearch();

    // Handle browser back/forward
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(1) || 'home';
        navigateToPage(hash);
    });
}

// ==========================================
// INITIALIZATION
// ==========================================

async function init() {
    console.log('Initializing MLBB Wiki...');

    // Setup event listeners
    setupEventListeners();

    // Load data
    await fetchData();

    // Handle initial route from URL hash
    const hash = window.location.hash.slice(1) || 'home';
    navigateToPage(hash);

    console.log('MLBB Wiki initialized successfully!');
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ==========================================
// BACK TO TOP BUTTON
// ==========================================

function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        // Show button when scrolled halfway down the page
        const scrollThreshold = document.documentElement.scrollHeight / 2;
        
        if (window.scrollY > scrollThreshold) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Initialize back to top button when DOM is loaded
document.addEventListener('DOMContentLoaded', initBackToTop);
