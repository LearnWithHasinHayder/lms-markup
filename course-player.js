// Make coursePlayer function globally available
function coursePlayer() {
  return {
    courseData: null,
    currentVideo: null,
    sidebarOpen: false,
    isDark: false,
    currentVideoIndex: 0,
    allVideos: [],
    
    init() {
      this.loadCourseData();
      this.initializeTheme();
      this.setupResizeHandler();
    },
    
    async loadCourseData() {
      try {
        const response = await fetch('course.json');
        this.courseData = await response.json();
        
        // Flatten all videos for navigation
        this.allVideos = [];
        this.courseData.course.chapters.forEach(chapter => {
          chapter.videos.forEach(video => {
            this.allVideos.push(video);
          });
        });
        
        // Initialize video states
        this.courseData.course.chapters.forEach(chapter => {
          chapter.isOpen = chapter.id === 1; // Open first chapter by default
          chapter.videos.forEach(video => {
            video.isBookmarked = false;
            video.isCompleted = false;
          });
        });
        
        // Select first video
        if (this.allVideos.length > 0) {
          this.selectVideo(this.allVideos[0]);
        }
        
        // Apply syntax highlighting after content is loaded
        this.$nextTick(() => {
          if (typeof hljs !== 'undefined') {
            hljs.highlightAll();
          }
        });
        
      } catch (error) {
        console.error('Failed to load course data:', error);
      }
    },
    
    selectVideo(video) {
      this.currentVideo = video;
      this.currentVideoIndex = this.allVideos.findIndex(v => v.id === video.id);
      
      // Open the chapter containing this video
      this.courseData.course.chapters.forEach(chapter => {
        chapter.isOpen = chapter.videos.some(v => v.id === video.id);
      });
      
      // Close sidebar on mobile
      if (this.isMobile()) {
        this.sidebarOpen = false;
      }
      
      // Apply syntax highlighting for new content
      this.$nextTick(() => {
        if (typeof hljs !== 'undefined') {
          hljs.highlightAll();
        }
      });
    },
    
    toggleChapter(chapter) {
      // Close all chapters, then open selected one (accordion behavior)
      this.courseData.course.chapters.forEach(ch => {
        ch.isOpen = ch.id === chapter.id ? !ch.isOpen : false;
      });
    },
    
    toggleBookmark(video) {
      if (video) {
        video.isBookmarked = !video.isBookmarked;
      }
    },
    
    toggleComplete() {
      if (this.currentVideo) {
        this.currentVideo.isCompleted = !this.currentVideo.isCompleted;
      }
    },
    
    previousVideo() {
      if (this.hasPreviousVideo()) {
        this.currentVideoIndex--;
        this.selectVideo(this.allVideos[this.currentVideoIndex]);
      }
    },
    
    nextVideo() {
      if (this.hasNextVideo()) {
        this.currentVideoIndex++;
        this.selectVideo(this.allVideos[this.currentVideoIndex]);
      }
    },
    
    hasPreviousVideo() {
      return this.currentVideoIndex > 0;
    },
    
    hasNextVideo() {
      return this.currentVideoIndex < this.allVideos.length - 1;
    },
    
    get progressPercentage() {
      if (this.allVideos.length === 0) return 0;
      const completedVideos = this.allVideos.filter(v => v.isCompleted).length;
      return Math.round((completedVideos / this.allVideos.length) * 100);
    },
    
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen;
    },
    
    closeSidebar() {
      this.sidebarOpen = false;
    },
    
    isMobile() {
      return window.innerWidth <= 768;
    },
    
    initializeTheme() {
      const stored = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDark = stored ? stored === 'dark' : prefersDark;
      this.updateTheme();
    },
    
    toggleTheme() {
      this.isDark = !this.isDark;
      this.updateTheme();
    },
    
    updateTheme() {
      if (this.isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    },
    
    setupResizeHandler() {
      window.addEventListener('resize', () => {
        // Alpine.js will automatically re-evaluate isMobile() when needed
      });
    }
  }
}