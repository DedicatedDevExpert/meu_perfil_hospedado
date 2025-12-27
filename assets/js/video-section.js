/**
 * Script para controle da seção de vídeo
 * 
 * Funcionalidades:
 * - Carrega o vídeo do YouTube ao clicar no botão de play
 * - Exibe o vídeo em um modal responsivo
 * - Fecha o vídeo ao clicar no botão de fechar
 * - Pausa o vídeo ao fechar o modal
 */

document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const playButton = document.getElementById('playButton');
    const closeButton = document.getElementById('closeVideo');
    const videoPlaceholder = document.getElementById('videoPlaceholder');
    const videoIframeContainer = document.getElementById('videoIframeContainer');
    const videoIframe = document.getElementById('videoIframe');
    
    // ID do vídeo do YouTube (substitua pelo ID do seu vídeo)
    const youtubeVideoId = '9ix7TUGVYIo'; // Matrix Resurrections Trailer
    
    // Função para abrir o vídeo
    function openVideo() {
        // Define a URL do iframe com o vídeo do YouTube
        videoIframe.src = `https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0`;
        
        // Esconde o placeholder e mostra o vídeo
        videoPlaceholder.style.display = 'none';
        videoIframeContainer.style.display = 'block';
        
        // Adiciona a classe 'active' para a animação de fade-in
        setTimeout(() => {
            videoIframeContainer.classList.add('active');
        }, 10);
        
        // Adiciona classe ao body para estilização adicional se necessário
        document.body.classList.add('video-open');
    }
    
    // Função para fechar o vídeo
    function closeVideo() {
        // Remove a classe 'active' para a animação de fade-out
        videoIframeContainer.classList.remove('active');
        
        // Aguarda a animação terminar antes de esconder o vídeo
        setTimeout(() => {
            videoIframeContainer.style.display = 'none';
            videoPlaceholder.style.display = 'flex';
            
            // Pausa o vídeo ao fechar
            videoIframe.src = '';
            
            // Remove a classe do body
            document.body.classList.remove('video-open');
        }, 300); // Tempo da transição CSS (0.3s)
    }
    
    // Event Listeners
    if (playButton) {
        playButton.addEventListener('click', openVideo);
    }
    
    if (closeButton) {
        closeButton.addEventListener('click', closeVideo);
    }
    
    // Fecha o vídeo ao pressionar a tecla ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && videoIframeContainer.style.display === 'block') {
            closeVideo();
        }
    });
    
    // Fecha o vídeo ao clicar fora do container
    videoIframeContainer.addEventListener('click', function(e) {
        if (e.target === videoIframeContainer) {
            closeVideo();
        }
    });
});
