// Configuración de la API mediante variables de entorno de Vite
const API_KEY = "pub_0b9ffec13cb04975a3cf6c192aa235af";
const API_URL = `https://newsdata.io/api/1/news?apikey=${API_KEY}&category=technology,science&language=es`;

const newsContainer = document.getElementById('news-container');
const downloadBtn = document.getElementById('downloadBtn');
let topTenNews = [];

// Imagen por defecto si la original falla o no existe
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=1000";

async function fetchNews() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (data.status === "success") {
            const news = data.results;
            topTenNews = news.slice(0, 10); // Guardamos el Top 10 para el TXT
            renderNews(news);
        } else {
            newsContainer.innerHTML = `<p class="text-danger">Error: ${data.message}</p>`;
        }
    } catch (error) {
        console.error("Error al obtener noticias:", error);
        newsContainer.innerHTML = `<p class="text-danger">Error de conexión con la API.</p>`;
    }
}

function renderNews(news) {
    newsContainer.innerHTML = ''; // Limpiar loader

    news.forEach(article => {
        const card = document.createElement('div');
        card.className = 'col-md-6 col-lg-4';
        
        const date = new Date(article.pubDate).toLocaleDateString();
        const image = article.image_url ? article.image_url : DEFAULT_IMAGE;

        card.innerHTML = `
            <div class="card h-100">
                <img src="${image}" class="card-img-top" alt="${article.title}" onerror="this.src='${DEFAULT_IMAGE}'">
                <div class="card-body d-flex flex-column">
                    <div class="mb-2">
                        <span class="source-badge"><i class="fa-solid fa-newspaper"></i> ${article.source_id.toUpperCase()}</span>
                    </div>
                    <h5 class="card-title">${article.title}</h5>
                    <p class="card-text text-secondary small">
                        ${article.description ? article.description.substring(0, 120) + '...' : 'Sin descripción disponible para esta noticia.'}
                    </p>
                    <div class="mt-auto d-flex justify-content-between align-items-center">
                        <small class="text-muted"><i class="fa-regular fa-calendar"></i> ${date}</small>
                        <a href="${article.link}" target="_blank" class="btn btn-sm btn-outline-warning">Leer más 🔗</a>
                    </div>
                </div>
            </div>
        `;
        newsContainer.appendChild(card);
    });
}

// Función para descargar el TXT
downloadBtn.addEventListener('click', () => {
    if (topTenNews.length === 0) {
        alert("Aún no hay noticias cargadas.");
        return;
    }

    let fileContent = `==========================================================\n`;
    fileContent += `   TOP 10 NOTICIAS TECNOLOGÍA Y CIENCIA - TECHNOVA\n`;
    fileContent += `   Generado el: ${new Date().toLocaleString()}\n`;
    fileContent += `==========================================================\n\n`;

    topTenNews.forEach((n, index) => {
        // Redacción profesional resumida
        const context = n.description 
            ? n.description.split('.').slice(0, 2).join('.') + '.' 
            : "Contexto de actualidad tecnológica en desarrollo a través de fuentes globales verificadas.";
        
        const features = `Esta noticia destaca por su impacto en el sector de ${n.category.join(', ')}, proporcionando información crítica desde la fuente ${n.source_id}. Es una lectura esencial para comprender la evolución técnica actual.`;

        fileContent += `[${index + 1}] TITULAR: ${n.title.toUpperCase()}\n`;
        fileContent += `----------------------------------------------------------\n`;
        fileContent += `CONTEXTO: ${context}\n\n`;
        fileContent += `RELEVANCIA: ${features}\n`;
        fileContent += `ENLACE DIRECTO: ${n.link}\n`;
        fileContent += `\n\n`;
    });

    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Top10_Noticias_Tech_${new Date().getTime()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
});

// Inicializar
fetchNews();