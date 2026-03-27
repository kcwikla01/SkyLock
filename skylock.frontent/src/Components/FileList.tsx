// FileList.tsx
import React, { useRef, useState, useEffect } from 'react'
import { FileDto, getId, getName } from '../types'
import FileTile from '../Components/FileTile'
import FolderTile from '../Components/FolderTile'
import { decryptPrefixedIVBlobToArrayBuffer, createThumbnail } from '../utils/cryptoUtils'
import * as pdfjsLib from 'pdfjs-dist'
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@5.5.207/build/pdf.worker.min.mjs`

type Props = {
    files: FileDto[];
    busyId: string | null;
    busyUpload: boolean;
    sub: string;
    onDownload: (f: FileDto) => void;
    onDelete: (f: FileDto) => void;
    onUpload: (file: File) => void;
    directories: string[];
    currentPath: string;
    getToken: () => Promise<string | null>;
    onFolderClick: (name: string) => void;
    onBack: () => void;
    onCreateFolder: () => void;
};

// ── Helper: enkoder WAV ──────────────────────────────────────────────────────
function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const bitDepth = 16;
    const samples = buffer.length * numChannels;
    const byteRate = (sampleRate * numChannels * bitDepth) / 8;
    const blockAlign = (numChannels * bitDepth) / 8;
    const dataSize = samples * (bitDepth / 8);
    const bufferOut = new ArrayBuffer(44 + dataSize);
    const view = new DataView(bufferOut);

    const write = (offset: number, str: string) =>
        [...str].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));

    write(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    write(8, 'WAVE');
    write(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    write(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < buffer.length; i++) {
        for (let ch = 0; ch < numChannels; ch++) {
            const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
            view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
            offset += 2;
        }
    }

    return new Blob([bufferOut], { type: 'audio/wav' });
}

// ── Helper: przytnij audio do 10 sekund ─────────────────────────────────────
async function trimAudioTo10Seconds(arrayBuffer: ArrayBuffer): Promise<string> {
    const audioContext = new AudioContext();
    const decoded = await audioContext.decodeAudioData(arrayBuffer.slice(0));

    const duration = Math.min(10, decoded.duration);
    const sampleRate = decoded.sampleRate;
    const numberOfChannels = decoded.numberOfChannels;
    const frameCount = Math.floor(duration * sampleRate);

    const trimmed = audioContext.createBuffer(numberOfChannels, frameCount, sampleRate);
    for (let ch = 0; ch < numberOfChannels; ch++) {
        const original = decoded.getChannelData(ch);
        trimmed.copyToChannel(original.slice(0, frameCount), ch);
    }

    const wavBlob = audioBufferToWavBlob(trimmed);
    await audioContext.close();
    return URL.createObjectURL(wavBlob);
}

// ── Helper: miniaturka pierwszej klatki wideo ────────────────────────────────
async function createVideoThumbnail(arrayBuffer: ArrayBuffer): Promise<string> {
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

// ── Helper: renderuj PDF do canvasów ────────────────────────────────────────
async function renderPdfPages(arrayBuffer: ArrayBuffer): Promise<string[]> {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    const urls: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;
        urls.push(canvas.toDataURL('image/webp', 0.85));
    }

    return urls;
}

// ── Helper: miniaturka pierwszej strony PDF ──────────────────────────────────
async function createPdfThumbnail(arrayBuffer: ArrayBuffer): Promise<string> {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 0.3 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas.toDataURL('image/webp', 0.7);
}

// ────────────────────────────────────────────────────────────────────────────

export default function FileList({ files, busyId, busyUpload, sub, onDownload, onDelete, onUpload, directories = [], currentPath = "\\", onFolderClick, onBack, onCreateFolder, getToken }: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
    const [previewFile, setPreviewFile] = useState<FileDto | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewPdfPages, setPreviewPdfPages] = useState<string[]>([]);
    const [previewText, setPreviewText] = useState<string | null>(null);

    const isImage = (name: string) => /\.(jpg|jpeg|png|webp|gif)$/i.test(name);
    const isVideo = (name: string) => /\.(mp4|webm)$/i.test(name);
    const isAudio = (name: string) => /\.(mp3|wav|ogg)$/i.test(name);
    const isPdf = (name: string) => /\.pdf$/i.test(name);
    const isTxt = (name: string) => /\.txt$/i.test(name);

    useEffect(() => {
        files.forEach(async (f) => {
            const id = getId(f);
            const name = getName(f);

            const shouldThumb = isImage(name) || isPdf(name) || isVideo(name);
            if (id && shouldThumb && !thumbnails[id]) {
                try {
                    const token = await getToken();
                    if (!token) return;

                    const response = await fetch(`/api/File/download/${id}`, {
                        headers: { Authorization: `Bearer ${token}` },
                        credentials: 'include',
                    });
                    const encryptedBlob = await response.blob();
                    const plainAb = await decryptPrefixedIVBlobToArrayBuffer(encryptedBlob, sub);

                    let thumbData: string;
                    if (isPdf(name)) {
                        thumbData = await createPdfThumbnail(plainAb);
                    } else if (isVideo(name)) {
                        thumbData = await createVideoThumbnail(plainAb);
                    } else {
                        thumbData = await createThumbnail(plainAb, "image/jpeg");
                    }

                    setThumbnails(prev => ({ ...prev, [id]: thumbData }));
                } catch (err) {
                    console.error("Błąd miniatury dla " + name, err);
                }
            }
        });
    }, [files, sub]);

    const handlePreview = async (f: FileDto) => {
        const id = getId(f);
        if (!id) return;

        const name = getName(f);

        // Nieobsługiwany format
        if (!isImage(name) && !isVideo(name) && !isAudio(name) && !isPdf(name) && !isTxt(name)) {
            setPreviewFile(f);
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
            const encryptedBlob = await response.blob();
            const plainAb = await decryptPrefixedIVBlobToArrayBuffer(encryptedBlob, sub);

            // Audio
            if (isAudio(name)) {
                const trimmedUrl = await trimAudioTo10Seconds(plainAb);
                setPreviewPdfPages([]);
                setPreviewText(null);
                setPreviewUrl(trimmedUrl);
                setPreviewFile(f);
                return;
            }

            // PDF
            if (isPdf(name)) {
                const pages = await renderPdfPages(plainAb);
                setPreviewPdfPages(pages);
                setPreviewText(null);
                setPreviewUrl('pdf');
                setPreviewFile(f);
                return;
            }

            // TXT
            if (isTxt(name)) {
                const text = new TextDecoder('utf-8').decode(plainAb);
                setPreviewText(text);
                setPreviewPdfPages([]);
                setPreviewUrl('txt');
                setPreviewFile(f);
                return;
            }

            // Obrazek / wideo
            let mimeType = 'application/octet-stream';
            if (isImage(name)) mimeType = 'image/jpeg';
            else if (isVideo(name)) mimeType = 'video/mp4';

            const blob = new Blob([plainAb], { type: mimeType });
            const url = URL.createObjectURL(blob);
            setPreviewPdfPages([]);
            setPreviewText(null);
            setPreviewUrl(url);
            setPreviewFile(f);
        } catch (err) {
            console.error("Błąd podglądu", err);
        }
    };

    const closePreview = () => {
        if (previewUrl && !previewUrl.startsWith('data:') && !['unsupported', 'pdf', 'txt'].includes(previewUrl)) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setPreviewFile(null);
        setPreviewPdfPages([]);
        setPreviewText(null);
    };

    return (
        <section className="card" style={{ minHeight: '70vh' }}>
            <div className="card-header-row">
                <h2>Twoje pliki</h2>
                <div className="card-actions">
                    <button className="btn btn-primary btn-sm" title="StworzFolder" onClick={onCreateFolder}>
                        <i className="bi bi-folder-plus"></i>
                    </button>
                    <button className="btn btn-primary btn-sm" title="Wróć wyżej" onClick={onBack}>
                        <i className="bi bi-arrow-left"></i>
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => fileInputRef.current?.click()} disabled={busyUpload}>
                        {busyUpload ? 'Wysyłanie…' : 'Upload'}
                    </button>
                    <input ref={fileInputRef} type="file" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUpload(file);
                        e.target.value = '';
                    }} style={{ display: 'none' }} />
                </div>
            </div>

            <div className="tiles">
                <div style={{
                    gridColumn: '1 / -1',
                    textAlign: 'center',
                    padding: '10px 0',
                    marginBottom: '10px',
                    fontSize: '1.2rem',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <strong style={{ color: '#888' }}>Ścieżka:</strong>
                    <span style={{ color: '#ffc107', marginLeft: '10px' }}>
                        {currentPath === "" ? "/" : `/${currentPath}`}
                    </span>
                </div>

                {directories.map((dirName, i) => (
                    <FolderTile key={`folder-${i}`} name={dirName} onClick={onFolderClick} />
                ))}

                {files.map((f, i) => {
                    const id = getId(f) ?? String(i);
                    const name = getName(f);
                    return (
                        <FileTile
                            key={id}
                            file={f}
                            id={id}
                            name={name}
                            isBusy={busyId === id}
                            thumbnailUrl={thumbnails[id]}
                            onDownload={onDownload}
                            onDelete={onDelete}
                            onPreview={handlePreview}
                        />
                    );
                })}
            </div>

            {/* Modal podglądu */}
            {previewFile && (previewUrl === 'unsupported' || previewUrl) && (
                <div className="modal-overlay" onClick={closePreview}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close" onClick={closePreview}>✕</button>
                        <p className="modal-filename">{getName(previewFile)}</p>

                        {previewUrl === 'unsupported' ? (
                            <div style={{ padding: '3rem', textAlign: 'center' }}>
                                <i className="bi bi-file-earmark-x" style={{ fontSize: '3rem', color: '#aaa' }}></i>
                                <p style={{ color: '#aaa', marginTop: '1rem', fontSize: '1rem' }}>
                                    Nieobsługiwany format pliku
                                </p>
                                <p style={{ color: '#555', fontSize: '0.85rem' }}>{getName(previewFile)}</p>
                            </div>

                        ) : previewUrl === 'pdf' ? (
                            <div style={{ overflowY: 'auto', maxHeight: '85vh', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {previewPdfPages.map((src, i) => (
                                    <img
                                        key={i}
                                        src={src}
                                        alt={`Strona ${i + 1}`}
                                        style={{ width: '100%', borderRadius: i === 0 ? '8px 8px 0 0' : i === previewPdfPages.length - 1 ? '0 0 8px 8px' : '0' }}
                                    />
                                ))}
                            </div>

                        ) : previewUrl === 'txt' ? (
                            <div style={{
                                overflowY: 'auto',
                                maxHeight: '80vh',
                                background: '#0d0d1a',
                                borderRadius: '8px',
                                padding: '1.5rem',
                                textAlign: 'left',
                            }}>
                                <pre style={{
                                    color: '#ccc',
                                    fontSize: '0.85rem',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    margin: 0,
                                }}>
                                    {previewText}
                                </pre>
                            </div>

                        ) : isImage(getName(previewFile)) ? (
                            <img
                                src={previewUrl!}
                                alt={getName(previewFile)}
                                style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px' }}
                            />

                        ) : isVideo(getName(previewFile)) ? (
                            <video
                                src={previewUrl!}
                                controls
                                autoPlay
                                style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px' }}
                                onLoadedMetadata={(e) => { e.currentTarget.currentTime = 0; }}
                            />

                        ) : isAudio(getName(previewFile)) ? (
                            <div style={{ padding: '2rem', textAlign: 'center' }}>
                                <i className="bi bi-music-note-beamed" style={{ fontSize: '3rem', color: '#aaa' }}></i>
                                <audio
                                    src={previewUrl!}
                                    controls
                                    autoPlay
                                    style={{ display: 'block', marginTop: '1rem', width: '100%' }}
                                />
                                <p style={{ color: '#888', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                                    Podgląd: pierwsze 10 sekund
                                </p>
                            </div>

                        ) : null}
                    </div>
                </div>
            )}
        </section>
    );
}