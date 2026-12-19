export default defineContentScript({
  matches: ["<all_urls>"],

  main() {
    browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type !== "VERITYLENS_SCAN_PAGE") {
        return;
      }

      const imageMap = new Map<string, any>();

      Array.from(document.images).forEach((image) => {
        const src = image.currentSrc || image.src;

        if (!src) return;

        if (!imageMap.has(src)) {
          imageMap.set(src, {
            src,
            alt: image.alt,
            naturalWidth: image.naturalWidth,
            naturalHeight: image.naturalHeight,
            displayWidth: image.width,
            displayHeight: image.height,
            loaded: image.complete && image.naturalWidth > 0,
            status: !image.complete
              ? "loading"
              : image.naturalWidth > 0
                ? "loaded"
                : "failed",
            occurrences: 0,
          });
        }

        const existingImage = imageMap.get(src);
        existingImage.occurrences += 1;
      });

      const images = Array.from(imageMap.values()).map((image, index) => ({
        id: `image-${index + 1}`,
        ...image,
      }));

      sendResponse({
        count: document.images.length,
        uniqueCount: images.length,
        duplicateCount: document.images.length - images.length,
        images: images.slice(0, 10),
      });
    });
  },
});
