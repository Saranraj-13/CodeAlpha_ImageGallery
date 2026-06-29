/**
 * Cosmic Horizons - Responsive Image Gallery Javascript
 * Author: Antigravity Assistant
 * Description: Manages the category filters, skeleton loading states, and lightbox popup
 *              with next/previous navigation and keyboard control support.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // DOM Elements
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryGrid = document.getElementById('gallery-grid');
  const cards = document.querySelectorAll('.gallery-card');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTag = document.getElementById('lightbox-tag');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');
  const lightboxImgWrapper = document.querySelector('.lightbox-image-wrapper');

  // State Variables
  let visibleCards = Array.from(cards); // Stores cards that are currently shown
  let currentActiveIndex = 0;          // Tracks the index of the image currently in the lightbox

  /* ==========================================================================
     SKELETON IMAGE LOADING HANDLER
     ========================================================================== */
  
  // Hides the skeleton loader with a smooth fade-out animation once the image has loaded
  function handleImageLoad(imgElement) {
    const skeleton = imgElement.previousElementSibling;
    if (skeleton && skeleton.classList.contains('image-skeleton')) {
      skeleton.style.opacity = '0';
      // Remove skeleton from DOM after transition completes to save resources
      setTimeout(() => {
        skeleton.remove();
      }, 500);
    }
  }

  // Hook up event listeners for image loads (handles both cached and newly loading images)
  document.querySelectorAll('.gallery-card img').forEach(img => {
    if (img.complete) {
      handleImageLoad(img);
    } else {
      img.addEventListener('load', () => {
        handleImageLoad(img);
      });
      // Fallback for errors to remove the skeleton loader
      img.addEventListener('error', () => {
        handleImageLoad(img);
      });
    }
  });

  /* ==========================================================================
     GALLERY CATEGORY FILTER SYSTEM
     ========================================================================== */
  
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // 1. Manage active button styling
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      // 2. Filter the cards
      const filterCategory = button.getAttribute('data-filter');
      
      cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (filterCategory === 'all' || cardCategory === filterCategory) {
          card.classList.remove('hide');
        } else {
          card.classList.add('hide');
        }
      });

      // 3. Update the state of visible cards for the lightbox navigation
      updateVisibleCards();
    });
  });

  // Re-evaluates which cards are visible on filter change
  function updateVisibleCards() {
    visibleCards = Array.from(document.querySelectorAll('.gallery-card:not(.hide)'));
  }

  /* ==========================================================================
     LIGHTBOX POPUP LOGIC
     ========================================================================== */

  // Populates elements and opens the lightbox
  function openLightbox(cardElement) {
    // Find index of the clicked card within the currently visible set
    currentActiveIndex = visibleCards.indexOf(cardElement);
    if (currentActiveIndex === -1) return; // Guard clause if card is hidden

    // Update Lightbox HTML content
    updateLightboxContent();

    // Show Lightbox with active transitions
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    
    // Prevent body scroll when lightbox is open
    document.body.style.overflow = 'hidden';
  }

  // Closes the lightbox
  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Reset image sources to save memory
    setTimeout(() => {
      lightboxImg.src = '';
      lightboxImg.classList.remove('loaded');
    }, 400);
  }

  // Updates the image details inside the lightbox based on the currentActiveIndex
  function updateLightboxContent() {
    const activeCard = visibleCards[currentActiveIndex];
    if (!activeCard) return;

    const img = activeCard.querySelector('img');
    const title = activeCard.querySelector('.card-title').textContent;
    const tag = activeCard.querySelector('.card-tag').textContent;
    const desc = activeCard.querySelector('.card-desc').textContent;

    // Show spinner & fade out previous image
    lightboxImgWrapper.classList.add('loading');
    lightboxImg.classList.remove('loaded');

    // Wait for the new image to load before fading it in
    const tempImage = new Image();
    tempImage.src = img.src;
    tempImage.onload = () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.classList.add('loaded');
      lightboxImgWrapper.classList.remove('loading');
    };

    // Update details texts
    lightboxTag.textContent = tag;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;

    // Dynamically color tag based on category
    const category = activeCard.getAttribute('data-category');
    setTagColor(category);
  }

  // Utility to set specific gradients/colors to tags in Lightbox
  function setTagColor(category) {
    lightboxTag.style.background = 'var(--accent-gradient)';
    if (category === 'space') {
      lightboxTag.style.background = 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)';
    } else if (category === 'fantasy') {
      lightboxTag.style.background = 'linear-gradient(135deg, #f59e0b 0%, #e11d48 100%)';
    } else if (category === 'nature') {
      lightboxTag.style.background = 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)';
    } else if (category === 'wonders') {
      lightboxTag.style.background = 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)';
    }
  }

  // Lightbox Navigation: Previous Image
  function prevImage() {
    if (visibleCards.length <= 1) return;
    currentActiveIndex--;
    if (currentActiveIndex < 0) {
      currentActiveIndex = visibleCards.length - 1; // Loop back to start
    }
    updateLightboxContent();
  }

  // Lightbox Navigation: Next Image
  function nextImage() {
    if (visibleCards.length <= 1) return;
    currentActiveIndex++;
    if (currentActiveIndex >= visibleCards.length) {
      currentActiveIndex = 0; // Wrap around to end
    }
    updateLightboxContent();
  }

  /* ==========================================================================
     EVENT LISTENERS & BINDINGS
     ========================================================================== */

  // Bind clicks on gallery cards to open the Lightbox
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      // If clicking the expand button or card body (ignoring link triggers if any)
      openLightbox(card);
    });
  });

  // Bind Lightbox Control Buttons
  lightboxCloseBtn.addEventListener('click', closeLightbox);
  lightboxPrevBtn.addEventListener('click', prevImage);
  lightboxNextBtn.addEventListener('click', nextImage);

  // Close Lightbox when clicking the backdrop background
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Bind Keyboard Navigation Shortcuts
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    } else if (e.key === 'ArrowRight') {
      nextImage();
    }
  });

  // Optional: Touch/Swipe Navigation support for Mobile responsiveness
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50; // Minimum distance in pixels to count as swipe
    if (touchEndX < touchStartX - swipeThreshold) {
      nextImage(); // Swipe Left -> Next
    } else if (touchEndX > touchStartX + swipeThreshold) {
      prevImage(); // Swipe Right -> Prev
    }
  }
});
