const express = require('express');
const cors = require('cors');
const productsData = require('./products');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());



// function to reccoment a product based on preferences
function getRecommendation(preferences) {
  const { usage, performance, portability, budget, purpose } = preferences;
  
  // Score each product based on preference matches
  const scoredProducts = productsData.products.map(product => {
    let score = 0;
    let matchDetails = [];
    
    // Usage match (weight: 25)
    if (product.usage === usage) {
      score += 25;
      matchDetails.push('usage');
    }
    
    // Performance match (weight: 20)
    if (product.performance === performance) {
      score += 20;
      matchDetails.push('performance');
    }
    
    // Portability match (weight: 20)
    if (product.portability === portability) {
      score += 20;
      matchDetails.push('portability');
    }
    
    // Budget match (weight: 20)
    if (product.budget === budget) {
      score += 20;
      matchDetails.push('budget');
    }
    
    // Purpose match (weight: 15)
    if (product.purpose === purpose) {
      score += 15;
      matchDetails.push('purpose');
    }
    
    return {
      ...product,
      score,
      matchDetails
    };
  });
  
  // Sort by score (highest first)
  scoredProducts.sort((a, b) => b.score - a.score);
  
  // Get top recommendation
  const topRecommendation = scoredProducts[0];
  
  // Generate match percentage
  const matchPercentage = Math.round((topRecommendation.score / 100) * 100);
  
  return {
    product: {
      id: topRecommendation.id,
      name: topRecommendation.name,
      price: topRecommendation.price,
      description: topRecommendation.description
    },
    matchPercentage,
    matchedCriteria: topRecommendation.matchDetails,
    reasoning: generateReasoning(topRecommendation, preferences)
  };
}

// Generate reason for purchase
function generateReasoning(product, preferences) {
  const reasons = [];
  
  if (product.usage === preferences.usage) {
    reasons.push(`optimized for ${preferences.usage} use`);
  }
  
  if (product.performance === preferences.performance) {
    reasons.push(`delivers ${preferences.performance} performance`);
  }
  
  if (product.portability === preferences.portability) {
    reasons.push(`offers ${preferences.portability} portability`);
  }
  
  if (product.budget === preferences.budget) {
    reasons.push(`fits your ${preferences.budget} budget`);
  }
  
  if (product.purpose === preferences.purpose) {
    reasons.push(`perfect for ${preferences.purpose}`);
  }
  
  if (reasons.length === 0) {
    return "This is the closest match we could find based on your preferences.";
  }
  
  return `This laptop is recommended because it's ${reasons.join(', ')}.`;
}


app.post('/api/recommend', (req, res) => {
  try {
    const preferences = req.body;
    
    // Validate input
    if (!preferences.usage || !preferences.performance || 
        !preferences.portability || !preferences.budget || !preferences.purpose) {
      return res.status(400).json({ 
        error: 'Missing required preferences' 
      });
    }
    
    // Simulate loading time
    setTimeout(() => {
      const recommendation = getRecommendation(preferences);
      res.json(recommendation);
    }, 3000);
    
  } catch (error) {
    console.error('Error processing recommendation:', error);
    res.status(500).json({ 
      error: 'Failed to generate recommendation' 
    });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
