// --- Theme Toggle functionality ---
const themeToggleBtn = document.getElementById('theme-toggle');
const rootElement = document.documentElement;
const iconSpan = themeToggleBtn.querySelector('.icon');

// Check local storage or system preference for initial theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    rootElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
} else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    rootElement.setAttribute('data-theme', 'dark');
    updateThemeIcon('dark');
}

// Toggle theme on button click
themeToggleBtn.addEventListener('click', () => {
    const currentTheme = rootElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    rootElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    iconSpan.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// --- Global Utilities ---
const showToast = (message) => {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
};

const getLoaderHTML = () => `<div class="loader"></div>`;
const getErrorHTML = (message) => `<div class="error-message">Oops! ${message}</div>`;

window.copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Image URL copied to clipboard!');
    } catch (err) {
        console.error('Failed to copy: ', err);
        showToast('Failed to copy URL');
    }
};

// --- 1. Dog Finder API ---
const dogContent = document.getElementById('dog-content');
const btnDog = document.getElementById('btn-dog');

const fetchDog = async () => {
    dogContent.innerHTML = getLoaderHTML();
    btnDog.disabled = true;
    
    try {
        const response = await fetch('https://dog.ceo/api/breeds/image/random');
        if (!response.ok) throw new Error('Failed to fetch dog image');
        
        const data = await response.json();
        const imageUrl = data.message;
        
        // Extract breed from URL (format: .../breeds/hound-afghan/...)
        const parts = imageUrl.split('/');
        const breedIndex = parts.indexOf('breeds') + 1;
        let breed = 'Unknown Breed';
        if(breedIndex > 0 && breedIndex < parts.length) {
            breed = parts[breedIndex].replace('-', ' ');
        }
        
        dogContent.innerHTML = `
            <div class="dog-image-container">
                <img src="${imageUrl}" alt="A cute dog showing ${breed}" class="dog-image" loading="lazy">
                <button class="copy-wrapper" onclick="copyToClipboard('${imageUrl}')" aria-label="Copy image URL" title="Copy URL">
                    📋
                </button>
            </div>
            <div class="dog-breed">${breed}</div>
        `;
    } catch (error) {
        console.error('Error fetching dog:', error);
        dogContent.innerHTML = getErrorHTML('Could not fetch the dog. Please try again.');
    } finally {
        btnDog.disabled = false;
    }
};

btnDog.addEventListener('click', fetchDog);

// --- 2. Joke Generator API ---
const jokeContent = document.getElementById('joke-content');
const btnJoke = document.getElementById('btn-joke');

const fetchJoke = async () => {
    jokeContent.innerHTML = getLoaderHTML();
    btnJoke.textContent = "Loading...";
    btnJoke.disabled = true;
    
    try {
        const response = await fetch('https://official-joke-api.appspot.com/random_joke');
        if (!response.ok) throw new Error('Failed to fetch joke');
        
        const data = await response.json();
        
        jokeContent.innerHTML = `
            <div class="joke-setup">${data.setup}</div>
            <div class="joke-punchline">${data.punchline}</div>
        `;
        btnJoke.textContent = "Next Joke";
    } catch (error) {
        console.error('Error fetching joke:', error);
        jokeContent.innerHTML = getErrorHTML('Could not fetch a joke right now.');
        btnJoke.textContent = "Try Again";
    } finally {
        btnJoke.disabled = false;
    }
};

btnJoke.addEventListener('click', fetchJoke);

// --- 3. Random User Profile API ---
const userContent = document.getElementById('user-content');
const btnUser = document.getElementById('btn-user');

const fetchUser = async () => {
    userContent.innerHTML = getLoaderHTML();
    btnUser.disabled = true;
    
    try {
        const response = await fetch('https://randomuser.me/api/');
        if (!response.ok) throw new Error('Failed to fetch user');
        
        const data = await response.json();
        const user = data.results[0];
        const fullName = `${user.name.first} ${user.name.last}`;
        
        userContent.innerHTML = `
            <div class="user-profile">
                <img src="${user.picture.large}" alt="${fullName}" class="user-avatar">
                <div class="user-name">${fullName}</div>
                <div class="user-info">
                    <span class="info-item">📧 ${user.email}</span>
                    <span class="info-item">🌍 ${user.location.country}</span>
                    <span class="info-item">🎂 Age: ${user.dob.age}</span>
                    <span class="info-item">📱 ${user.phone}</span>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching user:', error);
        userContent.innerHTML = getErrorHTML('Could not generate a user.');
    } finally {
        btnUser.disabled = false;
    }
};

btnUser.addEventListener('click', fetchUser);

// --- 4. JSONPlaceholder Data API ---
const postsContent = document.getElementById('posts-content');
const btnPosts = document.getElementById('btn-posts');
const dataTypeSelect = document.getElementById('data-type-select');

const fetchData = async () => {
    postsContent.innerHTML = getLoaderHTML();
    btnPosts.disabled = true;
    const dataType = dataTypeSelect.value;
    
    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/${dataType}?_limit=5`);
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const data = await response.json();
        
        if (data.length === 0) {
            postsContent.innerHTML = '<div class="placeholder">No data found.</div>';
            return;
        }
        
        let html = '';
        data.forEach(item => {
            // Mapping attributes based on endpoint
            const title = item.title || item.name || `Item ${item.id}`;
            let body = item.body || item.email || '';
            let extraInfo = '';
            
            if (dataType === 'photos') {
                extraInfo = `<img src="${item.thumbnailUrl}" alt="${title}" style="width: 50px; height: 50px; border-radius: 4px; display: block; margin-top: 8px;">`;
                body = '';
            }

            html += `
                <div class="data-item">
                    <div class="data-title">${title}</div>
                    ${body ? `<div class="data-body">${body}</div>` : ''}
                    ${extraInfo}
                </div>
            `;
        });
        
        postsContent.innerHTML = html;
        
    } catch (error) {
        console.error('Error fetching data:', error);
        postsContent.innerHTML = getErrorHTML(`Could not load ${dataType}.`);
    } finally {
        btnPosts.disabled = false;
    }
};

btnPosts.addEventListener('click', fetchData);

// Refetch data when switching dropdown types (if already fetched once)
dataTypeSelect.addEventListener('change', () => {
    if (postsContent.querySelector('.data-item')) {
        fetchData();
    }
});
