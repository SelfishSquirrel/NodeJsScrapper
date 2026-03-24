const axios = require('axios');
const cheerio = require('cheerio');

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

async function scrapeAliExpress(searchTerm) {
  try {
    const encodedSearch = encodeURIComponent(searchTerm);
    const url = `https://www.aliexpress.com/wholesale?catId=0&SearchText=${encodedSearch}`;
    
    const response = await axios.get(url, { headers });
    const $ = cheerio.load(response.data);
    
    const products = [];
    
    $('h2.organic-list-offer__title, .product-name, [class*="title"]').each((index, element) => {
      if (index < 10) {
        const title = $(element).text().trim();
        const price = $(element)
          .closest('div')
          .find('[class*="price"], .price')
          .text()
          .trim();
        
        if (title) {
          products.push({
            id: index + 1,
            title: title,
            price: price || 'Not specified'
          });
        }
      }
    });
    
    return products;
  } catch (error) {
    console.error('Error scraping AliExpress:', error.message);
    return [];
  }
}

async function main() {
  console.log('Starting AliExpress scraper...\n');
  
  const searchTerm = 'laptop';
  console.log(`Searching for: "${searchTerm}"\n`);
  
  const products = await scrapeAliExpress(searchTerm);
  
  if (products.length > 0) {
    console.log('Found products:\n');
    products.forEach(product => {
      console.log(`${product.id}. ${product.title}`);
      console.log(`   Price: ${product.price}\n`);
    });
  } else {
    console.log('No products found.');
  }
}

main();
