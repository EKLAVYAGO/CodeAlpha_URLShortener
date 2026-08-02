export const API = {
    DEFAULT_URLS: [
        {id:'url_1', originalUrl:'https://github.com/eklavya/awesome-project', shortCode:'gh-proj', customAlias:'gh-proj', shortUrl:'https://snip.link/gh-proj', clicks:12453, status:'active', createdAt:'2026-01-15T10:30:00Z', expiresAt:null, qrCode:null},
        {id:'url_2', originalUrl:'https://medium.com/@eklavya/understanding-microservices-architecture-complete-guide', shortCode:'ms-guide', customAlias:'ms-guide', shortUrl:'https://snip.link/ms-guide', clicks:8721, status:'active', createdAt:'2026-02-20T14:15:00Z', expiresAt:'2026-12-31T23:59:59Z', qrCode:null},
        {id:'url_3', originalUrl:'https://stackoverflow.com/questions/12345/how-to-do-something', shortCode:'so-123', customAlias:null, shortUrl:'https://snip.link/aB3x9', clicks:543, status:'active', createdAt:'2026-03-01T09:00:00Z', expiresAt:null, qrCode:null},
        {id:'url_4', originalUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ', shortCode:'rick', customAlias:'rick', shortUrl:'https://snip.link/rick', clicks:15000, status:'active', createdAt:'2025-12-01T12:00:00Z', expiresAt:null, qrCode:null},
        {id:'url_5', originalUrl:'https://dev.to/eklavya/my-awesome-post', shortCode:'dev-post', customAlias:'dev-post', shortUrl:'https://snip.link/dev-post', clicks:2341, status:'expired', createdAt:'2026-01-10T11:00:00Z', expiresAt:'2026-02-10T11:00:00Z', qrCode:null},
        {id:'url_6', originalUrl:'https://twitter.com/eklavya/status/123456789', shortCode:'tw-123', customAlias:null, shortUrl:'https://snip.link/cX5y2', clicks:890, status:'active', createdAt:'2026-04-15T08:30:00Z', expiresAt:null, qrCode:null},
        {id:'url_7', originalUrl:'https://linkedin.com/in/eklavya', shortCode:'li-profile', customAlias:'li-profile', shortUrl:'https://snip.link/li-profile', clicks:4521, status:'active', createdAt:'2026-01-05T10:00:00Z', expiresAt:null, qrCode:null},
        {id:'url_8', originalUrl:'https://notion.so/eklavya/my-workspace', shortCode:'notion-ws', customAlias:'notion-ws', shortUrl:'https://snip.link/notion-ws', clicks:120, status:'active', createdAt:'2026-05-20T14:20:00Z', expiresAt:null, qrCode:null},
        {id:'url_9', originalUrl:'https://figma.com/file/12345/design', shortCode:'fig-des', customAlias:'fig-des', shortUrl:'https://snip.link/fig-des', clicks:3412, status:'active', createdAt:'2026-02-28T16:45:00Z', expiresAt:null, qrCode:null},
        {id:'url_10', originalUrl:'https://vercel.com/eklavya/project', shortCode:'ver-proj', customAlias:null, shortUrl:'https://snip.link/pQ8m1', clicks:67, status:'active', createdAt:'2026-06-10T09:15:00Z', expiresAt:null, qrCode:null},
        {id:'url_11', originalUrl:'https://netlify.com/eklavya/site', shortCode:'net-site', customAlias:null, shortUrl:'https://snip.link/zW2k9', clicks:0, status:'active', createdAt:'2026-07-21T10:00:00Z', expiresAt:null, qrCode:null},
        {id:'url_12', originalUrl:'https://npmjs.com/package/my-pkg', shortCode:'npm-pkg', customAlias:'npm-pkg', shortUrl:'https://snip.link/npm-pkg', clicks:8912, status:'active', createdAt:'2026-01-25T11:30:00Z', expiresAt:null, qrCode:null},
        {id:'url_13', originalUrl:'https://github.com/eklavya/another-project', shortCode:'gh-anot', customAlias:null, shortUrl:'https://snip.link/jH7b4', clicks:432, status:'expired', createdAt:'2025-11-15T08:00:00Z', expiresAt:'2026-01-15T08:00:00Z', qrCode:null},
        {id:'url_14', originalUrl:'https://codepen.io/eklavya/pen/12345', shortCode:'cp-123', customAlias:null, shortUrl:'https://snip.link/vN3c8', clicks:156, status:'active', createdAt:'2026-05-05T13:40:00Z', expiresAt:null, qrCode:null},
        {id:'url_15', originalUrl:'https://dribbble.com/eklavya/shots', shortCode:'drib-shots', customAlias:'drib-shots', shortUrl:'https://snip.link/drib-shots', clicks:2104, status:'active', createdAt:'2026-03-12T15:10:00Z', expiresAt:null, qrCode:null}
    ],

    _delay(ms) {
        const time = ms || Math.floor(Math.random() * 500) + 300;
        return new Promise(resolve => setTimeout(resolve, time));
    },

    _getURLs() {
        const stored = localStorage.getItem('sniplink_urls');
        if (stored) {
            return JSON.parse(stored);
        }
        this._saveURLs(this.DEFAULT_URLS);
        return this.DEFAULT_URLS;
    },

    _saveURLs(urls) {
        localStorage.setItem('sniplink_urls', JSON.stringify(urls));
    },

    _generateShortCode() {
        return Math.random().toString(36).substring(2, 8);
    },

    async login(email, password) {
        await this._delay();
        const user = { id: 'u_1', name: 'Eklavya Kumar', email: email, avatar: null };
        const token = 'fake_jwt_token_12345';
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        return { success: true, data: { user, token } };
    },

    async signup({name, email, password}) {
        await this._delay();
        const user = { id: 'u_' + Date.now(), name, email, avatar: null };
        const token = 'fake_jwt_token_' + Date.now();
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        return { success: true, data: { user, token } };
    },

    async logout() {
        await this._delay(200);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        return { success: true };
    },

    async generateShortURL({originalUrl, customAlias, expiresAt}) {
        await this._delay();
        const urls = this._getURLs();
        const shortCode = customAlias || this._generateShortCode();
        
        if (customAlias && urls.some(u => u.shortCode === customAlias)) {
            throw new Error('Alias already in use');
        }

        const newUrl = {
            id: 'url_' + Date.now(),
            originalUrl,
            shortCode,
            customAlias: customAlias || null,
            shortUrl: `https://snip.link/${shortCode}`,
            clicks: 0,
            status: 'active',
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt || null,
            qrCode: null
        };

        urls.unshift(newUrl);
        this._saveURLs(urls);
        return { success: true, data: newUrl };
    },

    async getAllURLs({page = 1, limit = 6, search = '', status = 'all', sort = 'newest'} = {}) {
        await this._delay();
        let urls = this._getURLs();

        if (search) {
            const s = search.toLowerCase();
            urls = urls.filter(u => u.originalUrl.toLowerCase().includes(s) || u.shortCode.toLowerCase().includes(s));
        }

        if (status !== 'all') {
            urls = urls.filter(u => u.status === status);
        }

        if (sort === 'newest') {
            urls.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sort === 'oldest') {
            urls.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sort === 'clicks') {
            urls.sort((a, b) => b.clicks - a.clicks);
        } else if (sort === 'alpha') {
            urls.sort((a, b) => a.shortCode.localeCompare(b.shortCode));
        }

        const total = urls.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const paginatedUrls = urls.slice(startIndex, startIndex + limit);

        return {
            success: true,
            data: {
                urls: paginatedUrls,
                total,
                page,
                totalPages,
                limit
            }
        };
    },

    async getURLById(id) {
        await this._delay();
        const urls = this._getURLs();
        const url = urls.find(u => u.id === id);
        if (!url) throw new Error('URL not found');
        return { success: true, data: url };
    },

    async updateURL(id, data) {
        await this._delay();
        const urls = this._getURLs();
        const index = urls.findIndex(u => u.id === id);
        if (index === -1) throw new Error('URL not found');
        
        urls[index] = { ...urls[index], ...data };
        this._saveURLs(urls);
        return { success: true, data: urls[index] };
    },

    async deleteURL(id) {
        await this._delay();
        const urls = this._getURLs();
        const filtered = urls.filter(u => u.id !== id);
        this._saveURLs(filtered);
        return { success: true };
    },

    async getAnalytics(urlId = null) {
        await this._delay(600);
        return {
            success: true,
            data: {
                totalClicks: 45678,
                uniqueVisitors: 32451,
                topCountry: 'United States',
                topBrowser: 'Chrome',
                dailyClicks: Array.from({length: 30}, (_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - (29 - i));
                    return {
                        date: d.toISOString().split('T')[0],
                        clicks: Math.floor(Math.random() * 190) + 10
                    };
                }),
                monthlyClicks: Array.from({length: 12}, (_, i) => {
                    return {
                        month: `Month ${i+1}`,
                        clicks: Math.floor(Math.random() * 7000) + 1000
                    };
                }),
                referrers: [
                    {source:'Direct', visits:15234, percentage:42},
                    {source:'Google', visits:8456, percentage:23},
                    {source:'Twitter', visits:5678, percentage:16},
                    {source:'LinkedIn', visits:3421, percentage:9},
                    {source:'GitHub', visits:2345, percentage:6},
                    {source:'Reddit', visits:1234, percentage:3}
                ],
                countries: [
                    {country:'United States', flag:'🇺🇸', visits:18234, percentage:38},
                    {country:'India', flag:'🇮🇳', visits:9876, percentage:21},
                    {country:'United Kingdom', flag:'🇬🇧', visits:5432, percentage:11},
                    {country:'Germany', flag:'🇩🇪', visits:4321, percentage:9},
                    {country:'Canada', flag:'🇨🇦', visits:3210, percentage:7},
                    {country:'Japan', flag:'🇯🇵', visits:2345, percentage:5},
                    {country:'Brazil', flag:'🇧🇷', visits:1987, percentage:4}
                ],
                devices: [
                    {device:'Desktop', visits:29876, percentage:65},
                    {device:'Mobile', visits:12876, percentage:28},
                    {device:'Tablet', visits:3210, percentage:7}
                ],
                browsers: [
                    {browser:'Chrome', visits:25432, percentage:55},
                    {browser:'Safari', visits:9876, percentage:22},
                    {browser:'Firefox', visits:5432, percentage:12},
                    {browser:'Edge', visits:3210, percentage:7}
                ],
                os: [
                    {os:'Windows', visits:18765, percentage:41},
                    {os:'macOS', visits:11234, percentage:24},
                    {os:'iOS', visits:7654, percentage:17},
                    {os:'Android', visits:5432, percentage:12},
                    {os:'Linux', visits:2876, percentage:6}
                ]
            }
        };
    },

    async getUserProfile() {
        await this._delay();
        const stored = localStorage.getItem('auth_user');
        if (stored) return { success: true, data: JSON.parse(stored) };
        return { success: true, data: { id: 'u_1', name: 'Eklavya Kumar', email: 'eklavya@example.com', avatar: null } };
    },

    async updateUserProfile(data) {
        await this._delay();
        const profile = await this.getUserProfile();
        const updated = { ...profile.data, ...data };
        localStorage.setItem('auth_user', JSON.stringify(updated));
        return { success: true, data: updated };
    },

    async updateSettings(data) {
        await this._delay();
        const current = JSON.parse(localStorage.getItem('sniplink_settings') || '{}');
        const updated = { ...current, ...data };
        localStorage.setItem('sniplink_settings', JSON.stringify(updated));
        return { success: true, data: updated };
    },

    copyShortURL(url) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(url);
        }
        return Promise.reject('Clipboard API not supported');
    },

    shareURL(url, title = 'Check out this link') {
        if (navigator.share) {
            return navigator.share({
                title: title,
                url: url
            });
        } else {
            return this.copyShortURL(url);
        }
    },

    isAuthenticated() {
        return !!localStorage.getItem('auth_token');
    },

    getCurrentUser() {
        const stored = localStorage.getItem('auth_user');
        return stored ? JSON.parse(stored) : null;
    }
};
