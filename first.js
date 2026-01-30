// ====================================
// STUDYNOTES APP - JavaScript
// ====================================

// Data Storage
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let stickyNotes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
let currentEditingNoteId = null;

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const addNoteBtn = document.getElementById('addNoteBtn');
const addStickyBtn = document.getElementById('addStickyBtn');
const floatingAddBtn = document.getElementById('floatingAddBtn');
const noteModal = document.getElementById('noteModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesGrid = document.getElementById('notesGrid');
const stickyContainer = document.getElementById('stickyContainer');
const modalTitle = document.getElementById('modalTitle');

// ====================================
// INITIALIZATION
// ====================================
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderNotes();
    renderStickyNotes();
    attachEventListeners();
});

// ====================================
// THEME MANAGEMENT
// ====================================
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// ====================================
// TAB NAVIGATION
// ====================================
function switchTab(tabName) {
    // Update tab buttons
    tabBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    // Update tab content
    tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === tabName) {
            content.classList.add('active');
        }
    });
}

// ====================================
// NOTES MANAGEMENT
// ====================================
function openNoteModal(noteId = null) {
    currentEditingNoteId = noteId;
    
    if (noteId) {
        // Edit existing note
        const note = notes.find(n => n.id === noteId);
        modalTitle.textContent = 'Edit Note';
        noteTitle.value = note.title;
        noteContent.value = note.content;
    } else {
        // Add new note
        modalTitle.textContent = 'Add New Note';
        noteTitle.value = '';
        noteContent.value = '';
    }
    
    noteModal.classList.add('active');
}

function closeNoteModal() {
    noteModal.classList.remove('active');
    currentEditingNoteId = null;
    noteTitle.value = '';
    noteContent.value = '';
}

function saveNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    
    if (!title || !content) {
        alert('Please fill in both title and content!');
        return;
    }
    
    if (currentEditingNoteId) {
        // Update existing note
        const noteIndex = notes.findIndex(n => n.id === currentEditingNoteId);
        notes[noteIndex].title = title;
        notes[noteIndex].content = content;
        notes[noteIndex].date = new Date().toLocaleDateString();
    } else {
        // Create new note
        const newNote = {
            id: Date.now(),
            title: title,
            content: content,
            date: new Date().toLocaleDateString()
        };
        notes.unshift(newNote);
    }
    
    localStorage.setItem('notes', JSON.stringify(notes));
    renderNotes();
    closeNoteModal();
}

function deleteNote(noteId) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(n => n.id !== noteId);
        localStorage.setItem('notes', JSON.stringify(notes));
        renderNotes();
    }
}

function renderNotes() {
    if (notes.length === 0) {
        notesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sticky-note"></i>
                <p>No notes yet. Click "Add Note" to create your first note!</p>
            </div>
        `;
        return;
    }
    
    notesGrid.innerHTML = notes.map(note => `
        <div class="note-card">
            <div class="note-card-header">
                <h3>${note.title}</h3>
                <div class="note-card-actions">
                    <button class="note-action-btn" onclick="openNoteModal(${note.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="note-action-btn delete" onclick="deleteNote(${note.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <p>${note.content}</p>
            <div class="note-card-date">
                <i class="fas fa-calendar"></i>
                ${note.date}
            </div>
        </div>
    `).join('');
}

// ====================================
// STICKY NOTES MANAGEMENT
// ====================================
const stickyColors = ['yellow', 'pink', 'blue', 'green'];

function addStickyNote() {
    const randomColor = stickyColors[Math.floor(Math.random() * stickyColors.length)];
    const randomRotation = (Math.random() - 0.5) * 10; // -5 to 5 degrees
    const randomX = Math.random() * (stickyContainer.offsetWidth - 220);
    const randomY = Math.random() * (stickyContainer.offsetHeight - 220);
    
    const stickyNote = {
        id: Date.now(),
        color: randomColor,
        content: '',
        rotation: randomRotation,
        x: randomX,
        y: randomY
    };
    
    stickyNotes.push(stickyNote);
    localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes));
    renderStickyNotes();
}

function deleteStickyNote(stickyId) {
    stickyNotes = stickyNotes.filter(s => s.id !== stickyId);
    localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes));
    renderStickyNotes();
}

function updateStickyContent(stickyId, content) {
    const sticky = stickyNotes.find(s => s.id === stickyId);
    if (sticky) {
        sticky.content = content;
        localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes));
    }
}

function renderStickyNotes() {
    if (stickyNotes.length === 0) {
        stickyContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-thumbtack"></i>
                <p>No sticky notes yet. Click "Add Sticky" to create one!</p>
            </div>
        `;
        return;
    }
    
    stickyContainer.innerHTML = stickyNotes.map(sticky => `
        <div class="sticky-note ${sticky.color}" 
             data-id="${sticky.id}"
             style="transform: rotate(${sticky.rotation}deg); left: ${sticky.x}px; top: ${sticky.y}px;">
            <div class="sticky-note-header">
                <button class="sticky-delete-btn" onclick="deleteStickyNote(${sticky.id})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <textarea placeholder="Write something..." 
                      oninput="updateStickyContent(${sticky.id}, this.value)">${sticky.content}</textarea>
        </div>
    `).join('');
    
    // Make sticky notes draggable
    makeStickyNotesDraggable();
}

// ====================================
// DRAG AND DROP FOR STICKY NOTES
// ====================================
function makeStickyNotesDraggable() {
    const stickyElements = document.querySelectorAll('.sticky-note');
    
    stickyElements.forEach(sticky => {
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        let xOffset = 0;
        let yOffset = 0;
        
        sticky.addEventListener('mousedown', dragStart);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', dragEnd);
        
        function dragStart(e) {
            if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') {
                return;
            }
            
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
            
            if (e.target === sticky) {
                isDragging = true;
            }
        }
        
        function drag(e) {
            if (isDragging) {
                e.preventDefault();
                
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                
                xOffset = currentX;
                yOffset = currentY;
                
                setTranslate(currentX, currentY, sticky);
            }
        }
        
        function dragEnd(e) {
            if (isDragging) {
                initialX = currentX;
                initialY = currentY;
                
                isDragging = false;
                
                // Save position
                const stickyId = parseInt(sticky.dataset.id);
                const stickyNote = stickyNotes.find(s => s.id === stickyId);
                if (stickyNote) {
                    const rect = sticky.getBoundingClientRect();
                    const containerRect = stickyContainer.getBoundingClientRect();
                    stickyNote.x = rect.left - containerRect.left;
                    stickyNote.y = rect.top - containerRect.top;
                    localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes));
                }
            }
        }
        
        function setTranslate(xPos, yPos, el) {
            const currentRotation = el.style.transform.match(/rotate\(([-\d.]+)deg\)/);
            const rotation = currentRotation ? currentRotation[1] : 0;
            el.style.transform = `translate3d(${xPos}px, ${yPos}px, 0) rotate(${rotation}deg)`;
        }
    });
}

// ====================================
// EVENT LISTENERS
// ====================================
function attachEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Tab navigation
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
    
    // Note modal controls
    addNoteBtn.addEventListener('click', () => openNoteModal());
    floatingAddBtn.addEventListener('click', () => {
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        if (activeTab === 'notes') {
            openNoteModal();
        } else {
            addStickyNote();
        }
    });
    closeModal.addEventListener('click', closeNoteModal);
    cancelBtn.addEventListener('click', closeNoteModal);
    saveNoteBtn.addEventListener('click', saveNote);
    
    // Sticky notes
    addStickyBtn.addEventListener('click', addStickyNote);
    
    // Close modal on outside click
    noteModal.addEventListener('click', (e) => {
        if (e.target === noteModal) {
            closeNoteModal();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Escape to close modal
        if (e.key === 'Escape' && noteModal.classList.contains('active')) {
            closeNoteModal();
        }
        
        // Ctrl/Cmd + S to save note
        if ((e.ctrlKey || e.metaKey) && e.key === 's' && noteModal.classList.contains('active')) {
            e.preventDefault();
            saveNote();
        }
    });
}

// ====================================
// UTILITY FUNCTIONS
// ====================================
// Export function for demo/testing
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone!')) {
        localStorage.removeItem('notes');
        localStorage.removeItem('stickyNotes');
        notes = [];
        stickyNotes = [];
        renderNotes();
        renderStickyNotes();
    }
}

// Make functions globally accessible
window.openNoteModal = openNoteModal;
window.deleteNote = deleteNote;
window.deleteStickyNote = deleteStickyNote;
window.updateStickyContent = updateStickyContent;
window.clearAllData = clearAllData;