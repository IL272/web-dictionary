// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultContainer = document.getElementById('result');

// API URL
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// Event Listeners
searchBtn.addEventListener('click', searchWord);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWord();
    }
});

// Search function
async function searchWord() {
    const word = searchInput.value.trim();
    
    if (!word) {
        showError('Please enter a word to search');
        return;
    }

    showLoading();

    try {
        const response = await fetch(API_URL + word);
        
        if (!response.ok) {
            throw new Error('Word not found');
        }

        const data = await response.json();
        displayResult(data[0]);
    } catch (error) {
        showError('Word not found. Please try another word.');
    }
}

// Display result
function displayResult(data) {
    resultContainer.classList.add('show');
    
    let htmlContent = `
        <div class="word-title">
            <span>${data.word}</span>
            ${data.phonetics[0]?.audio ? `<button class="audio-btn" onclick="playAudio('${data.phonetics[0].audio}')">🔊 Play</button>` : ''}
        </div>
    `;

    // Phonetic
    if (data.phonetic || data.phonetics[0]?.text) {
        htmlContent += `<div class="phonetic">${data.phonetic || data.phonetics[0].text}</div>`;
    }

    // Meanings
    data.meanings.forEach(meaning => {
        htmlContent += `
            <div class="meaning-section">
                <span class="part-of-speech">${meaning.partOfSpeech}</span>
        `;

        // Definitions
        meaning.definitions.slice(0, 3).forEach((def, index) => {
            htmlContent += `
                <div class="definition">
                    <div class="definition-text">${index + 1}. ${def.definition}</div>
                    ${def.example ? `<div class="example">"${def.example}"</div>` : ''}
                </div>
            `;
        });

        // Synonyms
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            htmlContent += `
                <div class="synonyms">
                    <strong>Synonyms:</strong>
                    <div class="synonym-list">
                        ${meaning.synonyms.slice(0, 5).map(syn => `<span class="synonym-tag">${syn}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        htmlContent += '</div>';
    });

    // Source
    if (data.sourceUrls && data.sourceUrls.length > 0) {
        htmlContent += `
            <div style="margin-top: 2rem; padding-top: 1rem; border-top: 2px solid #f1f5f9;">
                <strong>Source:</strong> <a href="${data.sourceUrls[0]}" target="_blank" style="color: var(--primary-color);">Wikipedia</a>
            </div>
        `;
    }

    resultContainer.innerHTML = htmlContent;
}

// Play audio
function playAudio(audioUrl) {
    if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.play();
    }
}

// Show loading state
function showLoading() {
    resultContainer.classList.add('show');
    resultContainer.innerHTML = `
        <div class="loading">
            <p>🔍 Searching for the word...</p>
        </div>
    `;
}

// Show error
function showError(message) {
    resultContainer.classList.add('show');
    resultContainer.innerHTML = `
        <div class="error-message">
            <p>❌ ${message}</p>
        </div>
    `;
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.feature-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'all 0.6s ease';
    observer.observe(card);
});
