import { useState, useEffect } from 'react';
import { FileDto, getId, getName } from '../types';
import { decryptPrefixedIVBlobToArrayBuffer, createThumbnail } from '../utils/cryptoUtils';
import { createPdfThumbnail } from '../utils/pdfUtils';
import { createVideoThumbnail } from '../utils/videoUtils';
import { isImage, isPdf, isVideo } from '../utils/fileTypeUtils';

type Options = {
    files: FileDto[];
    sub: string;
    getToken: () => Promise<string | null>;
};

export function useThumbnails({ files, sub, getToken }: Options) {
    const [thumbnails, setThumbnails] = useState<Record<string, string>>({});

    useEffect(() => {
        files.forEach(async (f) => {
            const id = getId(f);
            const name = getName(f);
            if (!id || thumbnails[id] || (!isImage(name) && !isPdf(name) && !isVideo(name))) return;

            try {
                const token = await getToken();
                if (!token) return;
                const response = await fetch(`/api/File/download/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                    credentials: 'include',
                });
                const plainAb = await decryptPrefixedIVBlobToArrayBuffer(await response.blob(), sub);
                const thumbData = isPdf(name)
                    ? await createPdfThumbnail(plainAb)
                    : isVideo(name)
                    ? await createVideoThumbnail(plainAb)
                    : await createThumbnail(plainAb, 'image/jpeg');
                setThumbnails(prev => ({ ...prev, [id]: thumbData }));
            } catch (err) {
                console.error('Błąd miniatury dla ' + name, err);
            }
        });
    }, [files, sub]);

    return thumbnails;
}
