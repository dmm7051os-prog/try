/**
 * JTR Autoglass Inc. - Mobile-First Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initBeforeAfterSlider();
  initAccordions();
  initTestimonialCarousel();
  initFloatingContact();
});

/**
 * Scroll Reveal Animations using IntersectionObserver
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('revealed'));
  }
}

/**
 * Before/After Image Comparison Slider with Touch Sync Support
 */
function initBeforeAfterSlider() {
  const slider = document.querySelector('.ba-slider-wrapper');
  if (!slider) return;

  const handle = slider.querySelector('.ba-slider-handle');
  const beforeImg = slider.querySelector('.ba-before');
  const beforeImgTag = beforeImg.querySelector('img');
  let isDragging = false;

  // Keep image aligned perfectly on mobile resize events
  const syncImageSize = () => {
    if (beforeImgTag && slider) {
      beforeImgTag.style.width = `${slider.offsetWidth}px`;
    }
  };

  syncImageSize();
  window.addEventListener('resize', syncImageSize);

  const moveSlider = (clientX) => {
    const rect = slider.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;

    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;

    handle.style.left = `${percentage}%`;
    beforeImg.style.width = `${percentage}%`;
  };

  // Mouse drag handlers
  handle.addEventListener('mousedown', (e) => {
    isDragging = true;
    e.preventDefault();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    moveSlider(e.clientX);
  });

  // Touch drag handlers (Mobile)
  handle.addEventListener('touchstart', (e) => {
    isDragging = true;
  });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    if (e.touches.length > 0) {
      moveSlider(e.touches[0].clientX);
    }
  });

  // Handle jumps on wrapper click
  slider.addEventListener('click', (e) => {
    if (e.target !== handle && !handle.contains(e.target)) {
      moveSlider(e.clientX);
    }
  });
}

/**
 * Collapsible Accordions (Services, About details)
 */
function initAccordions() {
  const headers = document.querySelectorAll('.accordion-header');

  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const body = item.querySelector('.accordion-body');
      const isActive = item.classList.contains('active');

      // Close all other active items (keeps view minimalist and tidy)
      const activeItems = document.querySelectorAll('.accordion-item.active');
      activeItems.forEach(activeItem => {
        if (activeItem !== item) {
          activeItem.classList.remove('active');
          activeItem.querySelector('.accordion-body').style.maxHeight = null;
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        body.style.maxHeight = null;
      } else {
        item.classList.add('active');
        body.style.maxHeight = `${body.scrollHeight}px`;
      }
    });
  });
}

/**
 * Testimonial Carousel sliding system
 */
function initTestimonialCarousel() {
  const track = document.querySelector('.carousel-track');
  const dotsContainer = document.querySelector('.carousel-dots');
  
  if (!track || !dotsContainer) return;

  const slides = Array.from(track.children);
  let currentIndex = 0;
  let autoplayInterval;

  // Append indicators dynamically
  slides.forEach((_, idx) => {
    const dot = document.createElement('button');
    dot.classList.add('carousel-dot');
    if (idx === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', `Go to testimonial slide ${idx + 1}`);
    dotsContainer.appendChild(dot);

    dot.addEventListener('click', () => {
      goToSlide(idx);
      resetAutoplay();
    });
  });

  const dots = Array.from(dotsContainer.children);

  const goToSlide = (index) => {
    currentIndex = index;
    track.style.transform = `translateX(-${index * 100}%)`;
    
    dots.forEach((dot, idx) => {
      if (idx === index) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  };

  const startAutoplay = () => {
    autoplayInterval = setInterval(() => {
      let nextIndex = currentIndex + 1;
      if (nextIndex >= slides.length) nextIndex = 0;
      goToSlide(nextIndex);
    }, 5000);
  };

  const resetAutoplay = () => {
    clearInterval(autoplayInterval);
    startAutoplay();
  };

  startAutoplay();
}

/**
 * Bottom contact form toggle & submission redirection setup
 */
function initFloatingContact() {
  const contactBtn = document.querySelector('.floating-contact-btn');
  const contactPanel = document.querySelector('.floating-contact-panel');
  const closeBtn = document.querySelector('.close-panel-btn');
  const actionTriggers = document.querySelectorAll('[data-action="contact-jtr"]');

  // Open overlay triggers
  const openPanel = (e) => {
    if (e) e.stopPropagation();
    if (contactPanel) contactPanel.classList.add('open');
  };

  if (contactBtn) contactBtn.addEventListener('click', openPanel);
  actionTriggers.forEach(btn => btn.addEventListener('click', openPanel));

  // Close triggers
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (contactPanel) contactPanel.classList.remove('open');
    });
  }

  // Dismiss on clicking outside panel bounds
  document.addEventListener('click', (e) => {
    if (contactPanel && contactPanel.classList.contains('open')) {
      if (!contactPanel.contains(e.target) && (!contactBtn || !contactBtn.contains(e.target))) {
        contactPanel.classList.remove('open');
      }
    }
  });

  // Automatically parse FormSubmit target configuration parameters
  const contactForms = document.querySelectorAll('form[action*="formsubmit.co"]');
  contactForms.forEach(form => {
    const nextField = form.querySelector('input[name="_next"]');
    if (nextField) {
      const currentHost = window.location.href.split('/').slice(0, -1).join('/');
      nextField.value = `${currentHost}/thank-you.html`;
    }

    form.addEventListener('submit', () => {
      const nameInput = form.querySelector('input[name="name"]');
      if (nameInput) {
        localStorage.setItem('lastSubmissionName', nameInput.value);
      }
    });
  });
}
