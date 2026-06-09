export async function createVideoThumbnail(arrayBuffer: ArrayBuffer): Promise<string> {
    const blob = new Blob([arrayBuffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);

    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.currentTime = 0.1;

        video.onloadeddata = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 150;
            const scale = MAX_WIDTH / video.videoWidth;
            canvas.width = MAX_WIDTH;
            canvas.height = video.videoHeight * scale;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/webp', 0.7));
        };

        video.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Błąd ładowania wideo'));
        };

        video.load();
    });
}
