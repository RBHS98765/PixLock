// Curated set of friendly, recognizable Unsplash images for graphical passwords
export const IMAGE_POOL = [
  {
    id: "cat",
    url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80",
    label: "Cat"
  },
  {
    id: "beach",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
    label: "Beach"
  },
  {
    id: "mountains",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
    label: "Mountains"
  },
  {
    id: "city",
    url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=80",
    label: "City"
  },
  {
    id: "forest",
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&q=80",
    label: "Forest"
  },
  {
    id: "dog",
    url: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&q=80",
    label: "Dog"
  },
  {
    id: "coffee",
    url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
    label: "Coffee"
  },
  {
    id: "bicycle",
    url: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&q=80",
    label: "Bicycle"
  },
  {
    id: "car",
    url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80",
    label: "Car"
  },
  {
    id: "cooking",
    url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80",
    label: "Cooking"
  },
  {
    id: "music",
    url: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600&q=80",
    label: "Music"
  },
  {
    id: "books",
    url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80",
    label: "Books"
  }
];

// Get a shuffled subset of images
export function getImagePool() {
  return [...IMAGE_POOL].sort(() => Math.random() - 0.5);
}

export function getImageById(id) {
  return IMAGE_POOL.find(img => img.id === id);
}