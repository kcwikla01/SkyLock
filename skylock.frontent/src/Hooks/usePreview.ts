import { useState } from 'react';
import { FileDto, getId, getName } from '../types';
import { decryptPrefixedIVBlobToArrayBuffer } from '../utils/cryptoUtils';
import { renderPdfPages } from '../utils/pdfUtils';
import { trimAudioTo10Seconds } from '../utils/audioUtils';
import { isImage, isVideo, isAudio, isPdf, isTxt } from '../utils/fileTypeUtils';

type Options = {
    files: FileDto[];
    getToken: () => Promise<string | null>;
    sub: string;
};

export function usePreview({ files, getToken, sub }: Options) {
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewPdfPages, setPreviewPdfPages] = useState<string[]>([]);
    const [previewText, setPreviewText] = useState<string | null>(null);

    const previewFile = currentIndex !== null ? files[currentIndex] ?? null : null;

    const openFile = async (f: FileDto) => {
        const index = files.findIndex(x => getId(x) === getId(f));
        await loadIndex(index);
    };

    const loadIndex = async (index: number) => {
        const f = files[index];
        if (!f) return;

        const id = getId(f);
        const name = getName(f);

        // Revoke previous blob URL
        if (previewUrl && !previewUrl.startsWith('data:') && !['unsupported', 'pdf', 'txt'].includes(previewUrl)) {
            URL.revokeObjectURL(previewUrl);
        }

        if (!isImage(name) && !isVideo(name) && !isAudio(name) && !isPdf(name) && !isTxt(name)) {
            setCurrentIndex(index);
            setPreviewUrl('unsupported');
            setPreviewPdfPages([]);
            setPreviewText(null);
            return;
        }

        try {
            const token = await getToken();
            if (!token) return;
            const response = await fetch(`/api/File/download/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                credentials: 'include',
            });
            const plainAb = await decryptPrefixedIVBlobToArrayBuffer(await response.blob(), sub);

            if (isAudio(name)) {
                setPreviewUrl(await trimAudioTo10Seconds(plainAb));
                setPreviewPdfPages([]); setPreviewText(null);
            } else if (isPdf(name)) {
                setPreviewPdfPages(await renderPdfPages(plainAb));
                setPreviewText(null); setPreviewUrl('pdf');
            } else if (isTxt(name)) {
                setPreviewText(new TextDecoder('utf-8').decode(plainAb));
                setPreviewPdfPages([]); setPreviewUrl('txt');
            } else {
                const mimeType = isImage(name) ? 'image/jpeg' : isVideo(name) ? 'video/mp4' : 'application/octet-stream';
                setPreviewUrl(URL.createObjectURL(new Blob([plainAb], { type: mimeType })));
                setPreviewPdfPages([]); setPreviewText(null);
            }

            setCurrentIndex(index);
        } catch (err) {
            console.error('Błąd podglądu', err);
        }
    };

    const closeViewer = () => {
        if (previewUrl && !previewUrl.startsWith('data:') && !['unsupported', 'pdf', 'txt'].includes(previewUrl)) {
            URL.revokeObjectURL(previewUrl);
        }
        setCurrentIndex(null);
        setPreviewUrl(null);
        setPreviewPdfPages([]);
        setPreviewText(null);
    };

    const goNext = () => { if (currentIndex !== null && currentIndex < files.length - 1) loadIndex(currentIndex + 1); };
    const goPrev = () => { if (currentIndex !== null && currentIndex > 0) loadIndex(currentIndex - 1); };

    return {
        previewFile,
        previewUrl,
        previewPdfPages,
        previewText,
        hasNext: currentIndex !== null && currentIndex < files.length - 1,
        hasPrev: currentIndex !== null && currentIndex > 0,
        openFile,
        closeViewer,
        goNext,
        goPrev,
    };
}
