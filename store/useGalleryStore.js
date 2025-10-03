import { create } from "zustand";

const useGalleryStore = create((set) => ({
    user: null,
    setUser: (user) => set({ user }),
    darkMode: false,
    setDarkMode: (darkMode) => set({ darkMode }),
    images: [],
    setImages: (images) => set({ images }),
    addImage: (image) => set((state) => ({ images: [...state.images, image] })),
    removeImage: (id) =>
        set((state) => ({
            images: state.images.filter((image) => image.id !== id),
        })),
}));

export default useGalleryStore;
