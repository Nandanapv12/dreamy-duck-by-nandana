document.addEventListener('DOMContentLoaded', () => {
    // 1. Particle Generation
    const layers = {
        clouds: document.getElementById('layer-clouds'),
        stars: document.getElementById('layer-stars'),
        sparkles: document.getElementById('layer-sparkles'),
        petals: document.getElementById('layer-petals')
    };

    // Helper to get a random number
    const rand = (min, max) => Math.random() * (max - min) + min;

    // Create Clouds
    for (let i = 0; i < 15; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'particle cloud';
        const size = rand(50, 200);
        const width = size * rand(1.5, 3);
        cloud.style.width = width + 'px';
        cloud.style.height = size + 'px';
        cloud.style.left = rand(-10, 110) + 'vw';
        cloud.style.top = rand(-10, 110) + 'vh';
        cloud.style.animationDuration = rand(20, 60) + 's';
        cloud.style.animationDirection = Math.random() > 0.5 ? 'normal' : 'reverse';
        layers.clouds.appendChild(cloud);
    }

    // Create Sparkles
    for (let i = 0; i < 40; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'particle sparkle';
        const size = rand(2, 6);
        sparkle.style.width = size + 'px';
        sparkle.style.height = size + 'px';
        sparkle.style.left = rand(0, 100) + 'vw';
        sparkle.style.top = rand(0, 100) + 'vh';
        sparkle.style.animationDuration = rand(1, 4) + 's';
        sparkle.style.animationDelay = rand(0, 2) + 's';
        layers.sparkles.appendChild(sparkle);
    }

    // Create Petals
    for (let i = 0; i < 25; i++) {
        const petal = document.createElement('div');
        petal.className = 'particle petal';
        const size = rand(10, 20);
        petal.style.width = size + 'px';
        petal.style.height = size + 'px';
        petal.style.left = rand(-10, 110) + 'vw';
        // Distribute them evenly through cycle
        petal.style.animationDuration = rand(10, 25) + 's';
        petal.style.animationDelay = '-' + rand(0, 25) + 's';
        petal.style.setProperty('--scale', rand(0.5, 1.2));
        layers.petals.appendChild(petal);
    }

    // Create Hearts
    for (let i = 0; i < 15; i++) {
        const heart = document.createElement('div');
        heart.className = 'particle heart';
        const size = rand(10, 25);
        heart.style.width = size + 'px';
        heart.style.height = size + 'px';
        heart.style.left = rand(0, 100) + 'vw';
        heart.style.animationDuration = rand(15, 30) + 's';
        heart.style.animationDelay = '-' + rand(0, 30) + 's';
        heart.style.setProperty('--scale', rand(0.5, 1));
        layers.petals.appendChild(heart);
    }

    // 2. Parallax Effect on Mouse Move
    const space = document.getElementById('space');
    const parallaxLayers = document.querySelectorAll('.parallax-layer');

    window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;

        parallaxLayers.forEach(layer => {
            const speed = parseFloat(layer.getAttribute('data-speed'));
            const xOffset = x * speed * 50;
            const yOffset = y * speed * 50;
            layer.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
        });

        // Small whoosh sound logic could go here if mouse speed is high
    });

    // 3. Audio & Interactions
    const duckContainer = document.getElementById('duck-container');
    
    // Web Audio API for Chimes
    let audioCtx = null;
    
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playChime() {
        initAudio();
        // A soft, dreamy chord mapping (C maj7ish)
        const frequencies = [523.25, 659.25, 783.99, 987.77];
        
        frequencies.forEach((freq, i) => {
            setTimeout(() => {
                if(!audioCtx) return;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                
                // Add gentle filter
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 2000;
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                const now = audioCtx.currentTime;
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.08, now + 0.1); // soft attack
                gain.gain.exponentialRampToValueAtTime(0.001, now + 2); // long release
                
                osc.start(now);
                osc.stop(now + 2.1);
            }, i * 150); // Arpeggiate
        });
    }

    // Duck Click
    duckContainer.addEventListener('click', (e) => {
        // Spin action
        duckContainer.classList.remove('spin-action');
        // trigger reflow
        void duckContainer.offsetWidth;
        duckContainer.classList.add('spin-action');

        // Play sound
        playChime();

        // Create burst of sparkles at click location
        createSparkleBurst(e.clientX, e.clientY);
    });

    function createSparkleBurst(x, y) {
        for(let i=0; i<8; i++) {
            const burst = document.createElement('div');
            burst.className = 'particle sparkle';
            burst.style.width = '8px';
            burst.style.height = '8px';
            burst.style.left = x + 'px';
            // Adjust for scrolling/parallax visually
            burst.style.top = y + 'px';
            burst.style.transition = 'all 1s cubic-bezier(0.1, 0.8, 0.2, 1)';
            
            document.body.appendChild(burst);
            
            // Random displacement
            const angle = rand(0, Math.PI * 2);
            const dist = rand(30, 100);
            
            setTimeout(() => {
                burst.style.transform = `translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist}px) scale(0)`;
                burst.style.opacity = '0';
            }, 10);
            
            setTimeout(() => {
                burst.remove();
            }, 1000);
        }
    }
    
    // Auto-init audio quietly if user interacted early with document
    document.body.addEventListener('click', initAudio, { once: true });
});
