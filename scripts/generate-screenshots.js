// Script para generar screenshots automáticamente
// Instalar: npm install puppeteer

const puppeteer = require('puppeteer');

async function generateScreenshots() {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Configurar para móvil
  await page.setViewport({ width: 360, height: 640 });
  
  // Navegar a tu app
  await page.goto('http://localhost:3001'); // o tu URL desplegada
  
  // Screenshot principal
  await page.screenshot({ path: 'public/icons/screenshot-mobile.png' });
  
  // Screenshot con mensaje
  await page.type('textarea', '¡Hola Papá! ¿Cómo estás?');
  await page.click('button:nth-child(1)'); // Botón mostrar mensaje
  await page.screenshot({ path: 'public/icons/screenshot-message.png' });
  
  await browser.close();
  console.log('Screenshots generados para Play Store');
}

// generateScreenshots(); 