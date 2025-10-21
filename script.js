// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');
const resultContainer = document.getElementById('result');

// API URL
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// Event Listeners
searchBtn.addEventListener('click', searchWord);
clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.focus();
    resultContainer.classList.remove('show');
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWord();
    }
});

searchInput.addEventListener('input', () => {
    if (searchInput.value.trim() === '') {
        resultContainer.classList.remove('show');
    }
});

// Focus on input on load
window.addEventListener('load', () => {
    searchInput.focus();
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
            <p>🔍 Поиск слова</p>
        </div>
    `;
}

// Show error
function showError(message) {
    resultContainer.classList.add('show');
    resultContainer.innerHTML = `
        <div class="error-message">
            <p>❌ ${message}</p>
            <p style="font-size: 12px; margin-top: 8px; color: var(--text-secondary);">Попробуйте другое слово на английском</p>
        </div>
    `;
}

// Action buttons handlers
const actionBtns = document.querySelectorAll('.action-btn');
actionBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const btnText = btn.querySelector('span').textContent;
        alert(`Функция "${btnText}" будет доступна в следующих версиях!`);
    });
});

const settingsBtn = document.querySelector('.settings-btn');
if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
        alert('Настройки будут доступны в следующих версиях!');
    });
}
