const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

async function scrapeProduct(url) {
  try {
    const response = await axios.get(url, { headers });
    const $ = cheerio.load(response.data);
    
    const title = $('h1, [class*="title"]').first().text().trim();
    const price = $('[class*="price"], .price').first().text().trim();
    const rating = $('[class*="rating"], .star').first().text().trim();
    
    return { title, price, rating };
  } catch (error) {
    console.error('Error scraping product:', error.message);
    return null;
  }
}

async function scrapeCategory(searchTerm, pages = 1) {
  const results = [];
  
  for (let page = 1; page <= pages; page++) {
    try {
      const encodedSearch = encodeURIComponent(searchTerm);
      const url = `https://www.aliexpress.com/wholesale?catId=0&SearchText=${encodedSearch}&page=${page}`;
      
      console.log(`Fetching page ${page}...`);
      const response = await axios.get(url, { headers });
      const $ = cheerio.load(response.data);
      
      $('[class*="product"]').each((index, element) => {
        const title = $(element).find('[class*="title"]').text().trim();
        const price = $(element).find('[class*="price"]').text().trim();
        const link = $(element).find('a').attr('href');
        
        if (title && price) {
          results.push({
            title,
            price,
            link: link || 'N/A'
          });
        }
      });
    } catch (error) {
      console.error(`Error on page ${page}:`, error.message);
    }
  }
  
  return results;
}

async function saveToJSON(data, filename = 'products.json') {
  try {
    fs.writeFileSync(filename, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`Data saved to ${filename}`);
  } catch (error) {
    console.error('Error saving file:', error.message);
  }
}

module.exports = { scrapeProduct, scrapeCategory, saveToJSON };
