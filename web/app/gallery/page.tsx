"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// Filter categories - matching NrityaHop's dance styles
const categories = [
  "All",
  "Bollywood",
  "BollyHop",
  "Hip-Hop",
  "Classical",
  "Contemporary",
  "Kids",
];

// Gallery images - using actual NrityaHop images
const galleryImages = [
  {
    id: 1,
    src: "/images/nrityahop/workshop-1.jpg",
    alt: "Bollywood dance class at NrityaHop",
    category: "Bollywood",
    height: "tall",
  },
  {
    id: 2,
    src: "/images/nrityahop/workshop-2.jpg",
    alt: "BollyHop fusion performance",
    category: "BollyHop",
    height: "short",
  },
  {
    id: 3,
    src: "/images/nrityahop/workshop-3.jpg",
    alt: "Hip-Hop dance session",
    category: "Hip-Hop",
    height: "medium",
  },
  {
    id: 4,
    src: "/images/nrityahop/workshop-4.jpg",
    alt: "Classical dance performance",
    category: "Classical",
    height: "short",
  },
  {
    id: 5,
    src: "/images/nrityahop/workshop-5.jpg",
    alt: "Kids dance batch at NrityaHop",
    category: "Kids",
    height: "medium",
  },
  {
    id: 6,
    src: "/images/nrityahop/workshop-6.jpg",
    alt: "Contemporary dance workshop",
    category: "Contemporary",
    height: "short",
  },
  {
    id: 7,
    src: "/images/nrityahop/workshop-7.jpg",
    alt: "Bollywood freestyle session",
    category: "Bollywood",
    height: "medium",
  },
  {
    id: 8,
    src: "/images/nrityahop/workshop-8.jpg",
    alt: "BollyHop group performance",
    category: "BollyHop",
    height: "tall",
  },
  {
    id: 9,
    src: "/images/nrityahop/workshop-9.jpg",
    alt: "Hip-Hop dance workshop",
    category: "Hip-Hop",
    height: "short",
  },
  {
    id: 10,
    src: "/images/nrityahop/workshop-10.jpg",
    alt: "Classical Kathak dance class",
    category: "Classical",
    height: "medium",
  },
  {
    id: 11,
    src: "/images/nrityahop/workshop-11.jpg",
    alt: "Contemporary dance performance",
    category: "Contemporary",
    height: "medium",
  },
  {
    id: 12,
    src: "/images/nrityahop/workshop-12.jpg",
    alt: "Kids dance performance",
    category: "Kids",
    height: "short",
  },
];

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const filteredImages =
    activeFilter === "All"
      ? galleryImages
      : galleryImages.filter((img) => img.category === activeFilter);

  const closeModal = () => setSelectedImage(null);
  const selectedImageData = galleryImages.find((img) => img.id === selectedImage);

  // Get height class based on image height type
  const getHeightClass = (height: string) => {
    switch (height) {
      case "tall":
        return "h-[450px]";
      case "medium":
        return "h-[300px]";
      case "short":
        return "h-[220px]";
      default:
        return "h-[300px]";
    }
  };

  return (
    <>
      {/* Hero Section - Clean like Lovable */}
      <section className="pt-28 pb-8 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-5xl md:text-6xl font-serif mb-4">
              <span className="text-primary-400 italic">Gallery</span>
            </h1>
            <p className="text-white/60 text-lg">
              Capturing the magic of dance through our lens. Explore moments
              from our classes, events, and performances.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Tabs - Pill style like Lovable */}
      <section className="py-6 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveFilter(category)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeFilter === category
                    ? "bg-primary-400 text-background shadow-lg shadow-primary-400/25"
                    : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                {category}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Masonry Gallery Grid - Like Lovable */}
      <section className="py-8 pb-20 bg-background">
        <div className="container-custom">
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((image, index) => (
                <motion.div
                  key={image.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  onClick={() => setSelectedImage(image.id)}
                  className={`relative rounded-2xl overflow-hidden cursor-pointer group break-inside-avoid ${getHeightClass(image.height)}`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Category badge on hover */}
                  <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <span className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-medium text-white">
                      {image.category}
                    </span>
                  </div>
                  
                  {/* Zoom icon on hover */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                        />
                      </svg>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* No results */}
          {filteredImages.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-white/60 text-lg">
                No images found in this category.
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && selectedImageData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-5xl w-full max-h-[85vh] rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-[75vh]">
                <Image
                  src={selectedImageData.src}
                  alt={selectedImageData.alt}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                <p className="text-white font-medium text-lg">{selectedImageData.alt}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-primary-400/20 text-primary-400 rounded-full text-sm">
                  {selectedImageData.category}
                </span>
              </div>
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-b from-background to-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Want to Be Part of{" "}
              <span className="text-primary-400 italic">Our Story?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Join Nritya Hop and create beautiful dance memories with us.
            </p>
            <a href="/contact" className="btn-primary">
              Join Us Today
            </a>
          </motion.div>
        </div>
      </section>
    </>
  );
}
