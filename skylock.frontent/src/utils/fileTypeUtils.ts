export const isImage = (name: string) => /\.(jpg|jpeg|png|webp|gif)$/i.test(name);
export const isVideo = (name: string) => /\.(mp4|webm)$/i.test(name);
export const isAudio = (name: string) => /\.(mp3|wav|ogg)$/i.test(name);
export const isPdf   = (name: string) => /\.pdf$/i.test(name);
export const isTxt   = (name: string) => /\.txt$/i.test(name);
