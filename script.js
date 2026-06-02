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

    // Dynamic Audio Player with Crossfade & Playlist
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    const audio1 = document.getElementById('audio1');
    const audio2 = document.getElementById('audio2');
    
    if (audioToggleBtn && audio1 && audio2) {
        let isPlaying = false;
        let tracks = [
            'IMAGENS/clip1.mp3',
            'IMAGENS/clip2.mp3',
            'IMAGENS/clip3.mp3',
            'IMAGENS/clip4.mp3',
            'IMAGENS/clip5.mp3'
        ];
        
        // Randomize playlist on load
        tracks = tracks.sort(() => Math.random() - 0.5);
        
        let currentTrackIndex = 0;
        let isAudio1Active = true;
        let fadeIntervals = [];

        // Preload first track
        audio1.src = tracks[0];
        
        const fadeAudio = (audioObj, startVol, endVol, duration) => {
            const steps = 30;
            const stepTime = duration / steps;
            const volumeStep = (endVol - startVol) / steps;
            audioObj.volume = startVol;

            let currentStep = 0;
            let interval = setInterval(() => {
                currentStep++;
                let newVolume = startVol + (volumeStep * currentStep);
                newVolume = Math.max(0, Math.min(1, newVolume));
                audioObj.volume = newVolume;
                
                if (currentStep >= steps) {
                    clearInterval(interval);
                    if (endVol === 0) {
                        audioObj.pause();
                    }
                }
            }, stepTime);
            fadeIntervals.push(interval);
        };

        const clearFades = () => {
            fadeIntervals.forEach(clearInterval);
            fadeIntervals = [];
        };

        const checkTimeAndCrossfade = (e) => {
            if (!isPlaying) return;
            const currentAudio = e.target;
            const nextAudio = isAudio1Active ? audio2 : audio1;
            const crossfadeTime = 2000;
            
            // Check if we are in the last 2 seconds of the track
            if (currentAudio.duration && currentAudio.duration - currentAudio.currentTime <= crossfadeTime / 1000) {
                // Remove listener to prevent multiple triggers
                currentAudio.removeEventListener('timeupdate', checkTimeAndCrossfade);
                
                currentTrackIndex++;
                let isLooping = false;
                
                if (currentTrackIndex >= tracks.length) {
                    currentTrackIndex = 0;
                    isLooping = true;
                }
                
                nextAudio.src = tracks[currentTrackIndex];
                
                if (isLooping) {
                    // Loop behavior: Fade out current to 0, wait, fade in next
                    fadeAudio(currentAudio, currentAudio.volume, 0, crossfadeTime);
                    setTimeout(() => {
                        if(!isPlaying) return;
                        nextAudio.play();
                        fadeAudio(nextAudio, 0, 0.5, crossfadeTime);
                        isAudio1Active = !isAudio1Active;
                        nextAudio.addEventListener('timeupdate', checkTimeAndCrossfade);
                    }, crossfadeTime);
                } else {
                    // Crossfade behavior: Next audio plays while current fades out
                    nextAudio.play().then(() => {
                        fadeAudio(currentAudio, currentAudio.volume, 0, crossfadeTime);
                        fadeAudio(nextAudio, 0, 0.5, crossfadeTime);
                        isAudio1Active = !isAudio1Active;
                        nextAudio.addEventListener('timeupdate', checkTimeAndCrossfade);
                    }).catch(err => console.log(err));
                }
            }
        };

        audio1.addEventListener('timeupdate', checkTimeAndCrossfade);
        audio2.addEventListener('timeupdate', checkTimeAndCrossfade);

        audioToggleBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            clearFades();
            
            const currentAudio = isAudio1Active ? audio1 : audio2;
            const otherAudio = isAudio1Active ? audio2 : audio1;
            
            if (isPlaying) {
                // Unlock both audio elements for iOS/Mobile browsers
                audio1.play().then(() => { if(!isAudio1Active) audio1.pause(); }).catch(()=>{});
                audio2.play().then(() => { if(isAudio1Active) audio2.pause(); }).catch(()=>{});
                
                audioToggleBtn.innerHTML = '<i class="fas fa-volume-high"></i>';
                audioToggleBtn.classList.add('playing');
                currentAudio.play();
                fadeAudio(currentAudio, currentAudio.volume || 0, 0.5, 1500);
            } else {
                audioToggleBtn.innerHTML = '<i class="fas fa-volume-xmark"></i>';
                audioToggleBtn.classList.remove('playing');
                fadeAudio(currentAudio, currentAudio.volume, 0, 1500);
                if (otherAudio.volume > 0 && !otherAudio.paused) {
                    fadeAudio(otherAudio, otherAudio.volume, 0, 1500);
                }
            }
        });
    }
});
