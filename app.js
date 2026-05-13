document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initCrossword('cw-main', 'main');
    initGroups();
    initCartilla();
});

// --- Tabs Logic ---
function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));

            // Add active class to clicked tab
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Crossword Logic ---
// We define the starting positions of each word.
// Coordinates are approximated percentages (top, left) based on the image size.
// We will use a box width/height of roughly 4.2%
const boxSize = 4.15; // horizontal spacing
const dy = 3.95; // vertical spacing
const startTop = 15.5; // Top of row 1
const greyLeft = 53.1; // Left position of the grey column

const wordsData = [
    { id: 1, length: 6, offset: 3 },
    { id: 2, length: 6, offset: 4 },
    { id: 3, length: 8, offset: 1 },
    { id: 4, length: 7, offset: 3 },
    { id: 5, length: 10, offset: 5 },
    { id: 6, length: 4, offset: 1 },
    { id: 7, length: 6, offset: 1 },
    { id: 8, length: 11, offset: 3 },
    { id: 9, length: 6, offset: 1 },
    { id: 10, length: 11, offset: 2 },
    { id: 11, length: 9, offset: 0 },
    { id: 12, length: 8, offset: 0 },
    { id: 13, length: 9, offset: 0 },
    { id: 14, length: 5, offset: 0 }
];

const words = wordsData.map((w, index) => {
    return {
        id: w.id,
        length: w.length,
        top: startTop + (index * dy),
        left: greyLeft - (w.offset * boxSize)
    };
});

function initCrossword(containerId, storagePrefix) {
    const container = document.getElementById(containerId);
    if (!container) return;

    words.forEach((word, wordIndex) => {
        for (let i = 0; i < word.length; i++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 1;
            input.className = 'cw-input';
            
            // Calculate position
            const topPos = word.top;
            const leftPos = word.left + (i * boxSize);
            
            input.style.top = `${topPos}%`;
            input.style.left = `${leftPos}%`;
            
            // Generate unique ID for localStorage
            const inputId = `cw-${storagePrefix}-w${word.id}-l${i}`;
            input.id = inputId;
            
            // Load saved value
            const savedVal = localStorage.getItem(inputId);
            if (savedVal) input.value = savedVal;
            
            // Save on input
            input.addEventListener('input', (e) => {
                const val = e.target.value.toUpperCase();
                e.target.value = val;
                localStorage.setItem(inputId, val);
                
                // Auto-advance to next input if filled
                if (val && i < word.length - 1) {
                    const nextId = `cw-${storagePrefix}-w${word.id}-l${i+1}`;
                    const nextInput = document.getElementById(nextId);
                    if (nextInput) nextInput.focus();
                }
            });

            // Handle backspace for easier navigation
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && i > 0) {
                    const prevId = `cw-${storagePrefix}-w${word.id}-l${i-1}`;
                    const prevInput = document.getElementById(prevId);
                    if (prevInput) {
                        prevInput.focus();
                        prevInput.value = ''; // Optional: clear it
                    }
                }
            });

            container.appendChild(input);
        }
    });
}

window.clearCrossword = function(storagePrefix) {
    if (confirm('¿Estás seguro de querer limpiar todas las letras?')) {
        const prefix = `cw-${storagePrefix}`;
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(prefix)) {
                localStorage.removeItem(key);
            }
        });
        
        // Clear DOM inputs
        if (storagePrefix === 'main') {
            const inputs = document.querySelectorAll(`#cw-main .cw-input`);
            inputs.forEach(input => input.value = '');
        } else if (storagePrefix === 'groups') {
            const inputs = document.querySelectorAll(`.groups-grid .cw-input`);
            inputs.forEach(input => input.value = '');
        }
    }
}

// --- Groups Logic ---
function initGroups() {
    const grid = document.querySelector('.groups-grid');
    if (!grid) return;

    for (let g = 1; g <= 6; g++) {
        const groupHtml = `
            <div class="group-item">
                <div class="group-header">
                    <h3>Grupo ${g}</h3>
                    <input type="text" class="group-name-input" id="group-name-${g}" placeholder="Nombres de los integrantes...">
                </div>
                <div class="crossword-container" id="cw-group-${g}">
                    <img src="Crucigrama_page_1.png" alt="Crucigrama Grupo ${g}" class="crossword-bg">
                </div>
            </div>
        `;
        grid.insertAdjacentHTML('beforeend', groupHtml);
    }

    // Initialize logic for each group
    for (let g = 1; g <= 6; g++) {
        initCrossword(`cw-group-${g}`, `g${g}`);
        
        // Handle name input saving
        const nameInput = document.getElementById(`group-name-${g}`);
        const savedName = localStorage.getItem(`group-name-${g}`);
        if (savedName) nameInput.value = savedName;
        
        nameInput.addEventListener('input', (e) => {
            localStorage.setItem(`group-name-${g}`, e.target.value);
        });
    }
}

// --- Cartilla Logic ---
const cartillaFields = [];
const cartillaLayout = [
    { id: 'parentesco', t: 28, l: 20, w: 22, h: 2.5 },
    { id: 'nombre', t: 32, l: 14, w: 28, h: 2.5 },
    { id: 'nacimiento', t: 36, l: 22, w: 20, h: 2.5 },
    { id: 'defuncion', t: 40, l: 22, w: 20, h: 2.5 },
    { id: 'lugar', t: 44.5, l: 22, w: 20, h: 2.5 }
];

// Generate fields for the 4 cartillas (2x2 grid)
for(let row=0; row<2; row++) {
    for(let col=0; col<2; col++) {
        const quadrant = row * 2 + col + 1;
        const topOffset = row * 50;
        const leftOffset = col * 50;
        
        cartillaLayout.forEach(field => {
            cartillaFields.push({
                id: `q${quadrant}-${field.id}`,
                top: field.t + topOffset,
                left: field.l + leftOffset,
                width: field.w,
                height: field.h
            });
        });
    }
}

function initCartilla() {
    const container = document.getElementById('cartilla-main');
    if (!container) return;

    cartillaFields.forEach(field => {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'cartilla-input';
        
        input.style.top = `${field.top}%`;
        input.style.left = `${field.left}%`;
        input.style.width = `${field.width}%`;
        input.style.height = `${field.height}%`;
        
        const inputId = `cartilla-${field.id}`;
        input.id = inputId;
        
        const savedVal = localStorage.getItem(inputId);
        if (savedVal) input.value = savedVal;
        
        input.addEventListener('input', (e) => {
            localStorage.setItem(inputId, e.target.value);
        });
        
        container.appendChild(input);
    });
}

window.clearCartilla = function() {
    if (confirm('¿Estás seguro de limpiar la cartilla?')) {
        cartillaFields.forEach(field => {
            const inputId = `cartilla-${field.id}`;
            localStorage.removeItem(inputId);
            const input = document.getElementById(inputId);
            if (input) input.value = '';
        });
    }
}
