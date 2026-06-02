document.addEventListener("DOMContentLoaded", () => {
    const gridContainer = document.getElementById("background-grid");
    
    const totalThumbs = 19;
    const thumbImages = [];
    
    for (let i = 1; i <= totalThumbs; i++) {
        const num = i.toString().padStart(2, '0');
        thumbImages.push(`IMAGENS/thumbs/thumb_${num}.jpg`);
    }

    // Criar elementos img na grid
    const numItems = Math.max(20, thumbImages.length * 2);
    const gridItems = [];
    
    let shuffledThumbs = [...thumbImages].sort(() => Math.random() - 0.5);
    let thumbIndex = 0;
    
    function getNextThumb() {
        const thumb = shuffledThumbs[thumbIndex];
        thumbIndex++;
        if (thumbIndex >= shuffledThumbs.length) {
            shuffledThumbs = [...thumbImages].sort(() => Math.random() - 0.5);
            thumbIndex = 0;
        }
        return thumb;
    }

    for (let i = 0; i < numItems; i++) {
        const img = document.createElement("img");
        img.src = getNextThumb();
        img.className = "bg-item";
        
        if (Math.random() > 0.5) {
            img.classList.add("active");
        }

        gridContainer.appendChild(img);
        gridItems.push(img);
    }

    // Alterar imagens aleatoriamente
    function animateGrid() {
        const numToChange = Math.floor(Math.random() * 5) + 2;
        
        for (let i = 0; i < numToChange; i++) {
            const randomItemIndex = Math.floor(Math.random() * gridItems.length);
            const item = gridItems[randomItemIndex];
            
            // Fade out
            item.classList.remove("active");
            
            // Fade in com nova imagem
            setTimeout(() => {
                item.src = getNextThumb();
                item.classList.add("active");
            }, 2000);
        }
    }

    setInterval(animateGrid, 3000);
    
    // Efeito sutil de parallax no mousemove (Apenas em desktop)
    if(window.matchMedia("(min-width: 768px)").matches) {
        document.addEventListener("mousemove", (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            
            gridContainer.style.transform = `translate(${x}px, ${y}px)`;
        });
    }

    // Share Button Logic (Web Share API)
    const shareBtn = document.getElementById('share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const shareData = {
                title: 'Dilson Castro - Cantor e Ministro de Louvor',
                text: 'Acesse todos os links, músicas e contato do cantor e ministro de louvor Dilson Castro.',
                url: window.location.href
            };

            if (navigator.share) {
                try {
                    await navigator.share(shareData);
                } catch (err) {
                    console.log('Compartilhamento cancelado ou falhou:', err);
                }
            } else {
                // Fallback: Copy to clipboard if Web Share is not supported
                try {
                    await navigator.clipboard.writeText(shareData.url);
                    alert('Link copiado para a área de transferência!');
                } catch (err) {
                    console.error('Falha ao copiar:', err);
                }
            }
        });
    }

    // Audio Fade Logic
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    const bgAudio = document.getElementById('bg-audio');
    
    if (audioToggleBtn && bgAudio) {
        let isPlaying = false;
        let fadeInterval;

        const fadeAudio = (targetVolume, duration = 1500) => {
            clearInterval(fadeInterval);
            const steps = 30;
            const stepTime = duration / steps;
            const volumeStep = (targetVolume - bgAudio.volume) / steps;

            fadeInterval = setInterval(() => {
                let newVolume = bgAudio.volume + volumeStep;
                
                // Tratar limites para não exceder
                if ((volumeStep > 0 && newVolume >= targetVolume) || (volumeStep < 0 && newVolume <= targetVolume)) {
                    bgAudio.volume = targetVolume;
                    clearInterval(fadeInterval);
                    if (targetVolume === 0) {
                        bgAudio.pause();
                    }
                } else {
                    // Evitar valores fora do range
                    bgAudio.volume = Math.max(0, Math.min(1, newVolume));
                }
            }, stepTime);
        };

        audioToggleBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            if (isPlaying) {
                audioToggleBtn.innerHTML = '<i class="fas fa-volume-high"></i>';
                audioToggleBtn.classList.add('playing');
                bgAudio.volume = 0; // Começa no 0
                bgAudio.play().catch(e => console.log('Autoplay block:', e));
                fadeAudio(0.5, 2000); // Fade in até 50% de volume em 2 segundos
            } else {
                audioToggleBtn.innerHTML = '<i class="fas fa-volume-xmark"></i>';
                audioToggleBtn.classList.remove('playing');
                fadeAudio(0, 1500); // Fade out suavemente em 1.5 segundos
            }
        });
    }
});
