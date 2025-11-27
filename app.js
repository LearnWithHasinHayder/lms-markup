document.addEventListener('DOMContentLoaded', function() {
    const chapters = document.querySelectorAll('.chapter');
    const videos = document.querySelectorAll('.video');
    const contentDisplay = document.getElementById('content-display');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const completeBtn = document.getElementById('complete-btn');
    const bookmarkBtn = document.getElementById('bookmark-btn');
    const downloadBtn = document.getElementById('download-btn');
    const sidebar = document.getElementById('sidebar');
    const resizer = document.getElementById('sidebar-resizer');
    const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

    let currentVideoIndex = 0;
    const allVideos = Array.from(videos);

    function loadContent(video) {
        const contentType = video.dataset.contentType;
        const videoType = video.dataset.videoType;
        const resourceUrl = video.dataset.resourceUrl; //data-resource-url
        const resourceDownload = video.dataset.resourceDownload; //data-resource-download
        
        contentDisplay.innerHTML = ''; // Clear previous content

        // Hide or show download button based on resourceDownload
        if (!resourceDownload || resourceDownload === 'false') {
            downloadBtn.style.display = 'none';
        } else {
            downloadBtn.style.display = '';
        }

        console.log(contentType);
        if (contentType === 'video') {
            const contentSrc = video.dataset.contentSrc;
            const videoTitle = video.querySelector('h3').innerText;
            // Try to get a description from a data attribute or fallback to a default
            const videoDescription = video.dataset.description || '';
            contentDisplay.innerHTML = `
                <div>
                    <div class="video-container bg-black rounded-lg overflow-hidden shadow-lg">
                        <iframe src="${contentSrc}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    </div>
                    <h2 class="text-2xl font-bold mt-6 mb-2 px-4 md:px-8">${videoTitle}</h2>
                    <div class="text-gray-600 text-base px-4 md:px-8 mb-6" id="video-description">${videoDescription}</div>
                </div>
            `;
        } 
        // Note: Text content will now be handled dynamically via course.json
        
        // Update download link
        downloadBtn.href = resourceUrl;

        // Update active state in sidebar
        videos.forEach(v => v.classList.remove('active'));
        video.classList.add('active');
        
        // Update button states
        updateNavButtons();
        updateCompleteButton(video);
        updateBookmarkButton(video);
    }

    function updateNavButtons() {
        prevBtn.disabled = currentVideoIndex === 0;
        nextBtn.disabled = currentVideoIndex === allVideos.length - 1;
    }

    function updateCompleteButton(video) {
        if (video.classList.contains('completed')) {
            completeBtn.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Completed';
            completeBtn.classList.add('bg-green-100', 'text-green-700');
            completeBtn.classList.remove('border-green-500', 'text-green-600', 'hover:bg-green-50');
        } else {
            completeBtn.innerHTML = '<i class="far fa-check-circle mr-2"></i>Mark as Completed';
            completeBtn.classList.remove('bg-green-100', 'text-green-700');
            completeBtn.classList.add('border-green-500', 'text-green-600', 'hover:bg-green-50');
        }
    }
    
    function updateBookmarkButton(video) {
        const mainBookmarkIcon = bookmarkBtn.querySelector('i');
        const sidebarBookmarkIcon = video.querySelector('.fa-bookmark');

        if (video.classList.contains('bookmarked')) {
            mainBookmarkIcon.classList.replace('far', 'fas');
            mainBookmarkIcon.classList.add('text-blue-600');
            sidebarBookmarkIcon.classList.replace('far', 'fas');
            sidebarBookmarkIcon.classList.add('text-blue-600');
        } else {
            mainBookmarkIcon.classList.replace('fas', 'far');
            mainBookmarkIcon.classList.remove('text-blue-600');
            sidebarBookmarkIcon.classList.replace('fas', 'far');
            sidebarBookmarkIcon.classList.remove('text-blue-600');
        }
    }

    function openChapterForVideo(video) {
        // Find the parent chapter of the video
        const parentChapter = video.closest('.chapter');
        if (!parentChapter) return;
        chapters.forEach((chapter) => {
            if (chapter === parentChapter) {
                chapter.classList.add('open');
                const icon = chapter.querySelector('.chapter-header i');
                if (icon) {
                    icon.classList.remove('fa-chevron-up');
                    icon.classList.add('fa-chevron-down');
                }
            } else {
                chapter.classList.remove('open');
                const icon = chapter.querySelector('.chapter-header i');
                if (icon) {
                    icon.classList.remove('fa-chevron-down');
                    icon.classList.add('fa-chevron-up');
                }
            }
        });
    }

    // Chapter collapse functionality (accordion: only one open at a time, and clicking open chapter collapses it)
    chapters.forEach((chapter) => {
        const header = chapter.querySelector('.chapter-header');
        const icon = header.querySelector('i');
        header.addEventListener('click', () => {
            const isOpen = chapter.classList.contains('open');
            // If already open, collapse it
            if (isOpen) {
                chapter.classList.remove('open');
                if (icon) {
                    icon.classList.remove('fa-chevron-down');
                    icon.classList.add('fa-chevron-up');
                }
            } else {
                // Close all chapters, open only this one
                chapters.forEach((c) => {
                    c.classList.remove('open');
                    const otherIcon = c.querySelector('.chapter-header i');
                    if (otherIcon) {
                        otherIcon.classList.remove('fa-chevron-down');
                        otherIcon.classList.add('fa-chevron-up');
                    }
                });
                chapter.classList.add('open');
                if (icon) {
                    icon.classList.remove('fa-chevron-up');
                    icon.classList.add('fa-chevron-down');
                }
            }
        });
    });

    // Video click functionality
    allVideos.forEach((video, index) => {
        video.addEventListener('click', (e) => {
            // Prevent toggling bookmark when clicking the main video body
            if (e.target.closest('.fa-bookmark')) {
                return;
            }
            currentVideoIndex = index;
            loadContent(video);
            closeSidebar(); // Hide sidebar on mobile after click
        });

        // Sidebar bookmark toggle
        const bookmarkIcon = video.querySelector('.fa-bookmark');
        bookmarkIcon.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent video from loading again
            video.classList.toggle('bookmarked');
            
            if(video.classList.contains('active')) {
               updateBookmarkButton(video);
            } else {
               if (video.classList.contains('bookmarked')) {
                   bookmarkIcon.classList.replace('far', 'fas');
                   bookmarkIcon.classList.add('text-blue-600');
               } else {
                   bookmarkIcon.classList.replace('fas', 'far');
                   bookmarkIcon.classList.remove('text-blue-600');
               }
            }
        });
    });

    // Navigation button functionality
    prevBtn.addEventListener('click', () => {
        if (currentVideoIndex > 0) {
            currentVideoIndex--;
            const video = allVideos[currentVideoIndex];
            openChapterForVideo(video);
            loadContent(video);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentVideoIndex < allVideos.length - 1) {
            currentVideoIndex++;
            const video = allVideos[currentVideoIndex];
            openChapterForVideo(video);
            loadContent(video);
        }
    });

    // Control buttons functionality
    completeBtn.addEventListener('click', () => {
        const currentVideo = allVideos[currentVideoIndex];
        currentVideo.classList.toggle('completed');
        updateCompleteButton(currentVideo);
        updateAdminBar();
    });

    bookmarkBtn.addEventListener('click', () => {
        const currentVideo = allVideos[currentVideoIndex];
        currentVideo.classList.toggle('bookmarked');
        updateBookmarkButton(currentVideo);
    });

    // Admin bar logic
    function updateAdminBar() {
        // Set username (replace with real logic if needed)
        // const username = 'john.doe';
        // document.getElementById('admin-bar-username').innerHTML = `<i class="fas fa-user-circle mr-1"></i> ${username}`;
        // Calculate percentage complete
        const totalVideos = allVideos.length;
        const completedVideos = allVideos.filter(v => v.classList.contains('completed')).length;
        const percent = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
        document.getElementById('admin-bar-percentage').textContent = percent + '%';
    }
    // Update on load and when marking complete
    updateAdminBar();
    completeBtn.addEventListener('click', () => {
        updateAdminBar();
    });
    // Also update when toggling complete from sidebar (if you add such a feature)

    // Hamburger menu and responsive sidebar
    const hamburgerBtn = document.getElementById('hamburger-btn');
    function isMobile() {
        return window.innerWidth <= 768;
    }
    function closeSidebar() {
        if (isMobile()) {
            sidebar.classList.remove('open');
        }
    }
    hamburgerBtn.addEventListener('click', function() {
        sidebar.classList.add('open');
    });
    // Hide sidebar by default on mobile
    function setSidebarInitial() {
        if (isMobile()) {
            sidebar.classList.remove('open');
            // Show first video content on mobile
            if (allVideos.length > 0) {
                currentVideoIndex = 0;
                loadContent(allVideos[0]);
            }
        } else {
            sidebar.classList.add('open');
            // Show first video content on desktop
            if (allVideos.length > 0) {
                currentVideoIndex = 0;
                loadContent(allVideos[0]);
            }
        }
    }
    setSidebarInitial();
    window.addEventListener('resize', setSidebarInitial);

    // Sidebar resizer functionality
    let isResizing = false;
    let startX = 0;
    let startWidth = 0;

    // Only enable resizing on md and up
    function isResizable() {
        return window.innerWidth >= 768;
    }

    function setResizerVisibility() {
        if (isResizable()) {
            resizer.classList.remove('hidden');
        } else {
            resizer.classList.add('hidden');
            sidebar.style.width = '';
            sidebar.style.flex = '';
        }
    }
    setResizerVisibility();
    window.addEventListener('resize', setResizerVisibility);

    resizer.addEventListener('mousedown', function(e) {
        if (!isResizable()) return;
        isResizing = true;
        startX = e.clientX;
        startWidth = sidebar.offsetWidth;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', function(e) {
        if (!isResizing || !isResizable()) return;
        let newWidth = startWidth + (e.clientX - startX);
        newWidth = Math.max(180, Math.min(600, newWidth)); // min/max width
        sidebar.style.width = newWidth + 'px';
        sidebar.style.flex = 'none';
    });

    document.addEventListener('mouseup', function() {
        if (isResizing) {
            isResizing = false;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }
    });

    // Sidebar close button functionality
    function setSidebarCloseBtnVisibility() {
        if (window.innerWidth <= 768) {
            sidebarCloseBtn.style.display = 'block';
        } else {
            sidebarCloseBtn.style.display = 'none';
        }
    }
    setSidebarCloseBtnVisibility();
    window.addEventListener('resize', setSidebarCloseBtnVisibility);
    sidebarCloseBtn.addEventListener('click', function() {
        sidebar.classList.remove('open');
    });

    // Light/Dark mode logic
    (function() {
        const root = document.documentElement;
        const themeBtn = document.getElementById('theme-toggle-btn');
        const themeIcon = document.getElementById('theme-toggle-icon');
        // Check localStorage or system preference
        function getPreferredTheme() {
            const stored = localStorage.getItem('theme');
            if (stored) return stored;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        function setTheme(theme) {
            if (theme === 'dark') {
                root.classList.add('dark');
                themeIcon.className = 'fa fa-sun';
            } else {
                root.classList.remove('dark');
                themeIcon.className = 'fa fa-moon';
            }
            localStorage.setItem('theme', theme);
        }
        // Initial
        setTheme(getPreferredTheme());
        themeBtn.addEventListener('click', function() {
            const isDark = root.classList.contains('dark');
            setTheme(isDark ? 'light' : 'dark');
        });
    })();
});
