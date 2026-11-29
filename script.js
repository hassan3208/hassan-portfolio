const canvas = document.getElementById("scroll-canvas");
const context = canvas.getContext("2d");

const frameCount = 94;
const currentFrame = index => (
  `red_frames/frame_${(index + 1).toString().padStart(4, '0')}_landscape_red.png`
);

const images = [];

function resizeCanvasToImage(image) {
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
}

function drawFrame(image) {
    if (!image || !image.complete) return;

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
}

// Preload the first image and draw it immediately
const firstImage = new Image();
firstImage.src = currentFrame(0);
firstImage.onload = () => {
    resizeCanvasToImage(firstImage);
    drawFrame(firstImage);
    images[0] = firstImage;

    // Start preloading the rest of the images
    preloadImages();
};

firstImage.onerror = () => {
    console.error(`Failed to load red frame: ${firstImage.src}`);
};

function preloadImages() {
  for (let i = 1; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images[i] = img;
  }
}

// Optimization for smooth scrolling
let lastScrollTop = 0;
let ticking = false;

window.addEventListener('scroll', () => {
  lastScrollTop = window.scrollY;
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateImage(lastScrollTop);
      ticking = false;
    });
    ticking = true;
  }
});

function updateImage(scrollTop) {
  // Calculate max scrollable height
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  // Calculate the fraction of the page that has been scrolled
  const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));

  // Find the corresponding frame index
  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );

  drawFrame(images[frameIndex]);
}
