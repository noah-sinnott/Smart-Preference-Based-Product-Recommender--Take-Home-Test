const API_BASE_URL = 'http://localhost:3001/api';

// DOM Elements
const form = document.getElementById('preference-form');
const loadingEl = document.getElementById('loading');
const resultEl = document.getElementById('result');
const errorEl = document.getElementById('error');

const productNameEl = document.getElementById('product-name');
const productPriceEl = document.getElementById('product-price');
const productDescriptionEl = document.getElementById('product-description');
const productReasoningEl = document.getElementById('product-reasoning');
const matchBadgeEl = document.getElementById('match-badge');

const tryAgainBtn = document.getElementById('try-again-btn');
const retryBtn = document.getElementById('retry-btn');
const errorMessageEl = document.getElementById('error-message');

// State management
let currentPreferences = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  form.addEventListener('submit', handleFormSubmit);
  tryAgainBtn.addEventListener('click', resetForm);
  retryBtn.addEventListener('click', () => {
    hideError();
    if (currentPreferences) {
      getRecommendation(currentPreferences);
    } else {
      resetForm();
    }
  });
}


// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();
  
  // Collect form data
  const formData = new FormData(form);
  const preferences = {
    usage: formData.get('usage'),
    performance: formData.get('performance'),
    portability: formData.get('portability'),
    budget: formData.get('budget'),
    purpose: formData.get('purpose')
  };
  
  // Validate all fields are filled
  if (Object.values(preferences).some(value => !value)) {
    showError('Please fill in all preference fields');
    return;
  }
  
  currentPreferences = preferences;
  await getRecommendation(preferences);
}

// Get recommendation from API
async function getRecommendation(preferences) {
  try {
    showLoading();
    hideError();
    hideResult();
    
    const response = await fetch(`${API_BASE_URL}/recommend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preferences)
    });
    
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }
    
    const data = await response.json();
    displayRecommendation(data);
    
  } catch (error) {
    showError(
      'Please try again later.'
    );
  } finally {
    hideLoading();
  }
}

// Display recommendation
function displayRecommendation(data) {
  const { product, matchPercentage, reasoning } = data;
  
  productNameEl.textContent = product.name;
  productPriceEl.textContent = product.price.toLocaleString();
  productDescriptionEl.textContent = product.description;
  productReasoningEl.textContent = reasoning;
  matchBadgeEl.textContent = `${matchPercentage}% Match`;
  
  // Update badge color based on match percentage
  if (matchPercentage >= 80) {
    matchBadgeEl.style.backgroundColor = '#10B981'; // Green
  } else if (matchPercentage >= 60) {
    matchBadgeEl.style.backgroundColor = '#F59E0B'; // Orange
  } else {
    matchBadgeEl.style.backgroundColor = '#6B7280'; // Gray
  }
  
  showResult();
}



// UI management
function showLoading() {
  loadingEl.classList.remove('hidden');
  form.classList.add('hidden');
}

function hideLoading() {
  loadingEl.classList.add('hidden');
}

function showResult() {
  resultEl.classList.remove('hidden');
}

function hideResult() {
  resultEl.classList.add('hidden');
}

function showError(message) {
  errorMessageEl.textContent = message;
  errorEl.classList.remove('hidden');
  hideLoading();
}

function hideError() {
  errorEl.classList.add('hidden');
}

function resetForm() {
  form.reset();
  form.classList.remove('hidden');
  hideResult();
  hideError();
  currentPreferences = null;
}
