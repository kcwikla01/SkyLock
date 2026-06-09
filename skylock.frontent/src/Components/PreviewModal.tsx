import React, { useEffect } from 'react';
import { FileDto, getName } from '../types';
import { isImage, isVideo, isAudio } from '../utils/fileTypeUtils';

type Props = {
    previewFile: FileDto | null;
    previewUrl: string | null;
    previewPdfPages: string[];
    previewText: string | null;
    hasNext: boolean;
    hasPrev: boolean;
    onClose: () => void;
    onNext: () => void;
    onPrev: () => void;
};

export default function PreviewModal({
    previewFile, previewUrl, previewPdfPages, previewText,
    hasNext, hasPrev, onClose, onNext, onPrev,
}: Props) {
    if (!previewFile || !previewUrl) return null;

    const fileName = getName(previewFile);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight' && hasNext) onNext();
            if (e.key === 'ArrowLeft' && hasPrev) onPrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [hasNext, hasPrev, onNext, onPrev, onClose]);

    const renderContent = () => {
        if (previewUrl === 'unsupported') {
            return (
                <div style={{ padding: '3rem', textAlign: 'center' }}>
                    <i className="bi bi-file-earmark-x" style={{ fontSize: '3rem', color: '#aaa' }} />
                    <p style={{ color: '#aaa', marginTop: '1rem', fontSize: '1rem' }}>Nieobsługiwany format pliku</p>
                    <p style={{ color: '#555', fontSize: '0.85rem' }}>{fileName}</p>
                </div>
            );
        }
        if (previewUrl === 'pdf') {
            return (
                <div style={{ overflowY: 'auto', maxHeight: '75vh', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {previewPdfPages.map((src, i) => (
                        <img key={i} src={src} alt={`Strona ${i + 1}`} style={{ width: '100%', borderRadius: i === 0 ? '8px 8px 0 0' : i === previewPdfPages.length - 1 ? '0 0 8px 8px' : '0' }} />
                    ))}
                </div>
            );
        }
        if (previewUrl === 'txt' && previewText !== null) {
            return (
                <div style={{ overflowY: 'auto', maxHeight: '75vh', background: '#0d0d1a', borderRadius: '8px', padding: '1.5rem', textAlign: 'left' }}>
                    <pre style={{ color: '#ccc', fontSize: '0.85rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0 }}>{previewText}</pre>
                </div>
            );
        }
        if (isImage(fileName)) return <img src={previewUrl} alt={fileName} style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: '8px' }} />;
        if (isVideo(fileName)) return <video src={previewUrl} controls autoPlay style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: '8px' }} onLoadedMetadata={(e) => { e.currentTarget.currentTime = 0; }} />;
        if (isAudio(fileName)) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                    <i className="bi bi-music-note-beamed" style={{ fontSize: '3rem', color: '#aaa' }} />
                    <audio src={previewUrl} controls autoPlay style={{ display: 'block', marginTop: '1rem', width: '100%' }} />
                    <p style={{ color: '#888', marginTop: '0.5rem', fontSize: '0.85rem' }}>Podgląd: pierwsze 10 sekund</p>
                </div>
            );
        }
        return null;
    };

    const btnStyle = (active: boolean): React.CSSProperties => ({
        flex: 1,
        padding: '0.6rem',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '8px',
        color: '#fff',
        fontSize: '1.2rem',
        cursor: active ? 'pointer' : 'default',
        opacity: active ? 1 : 0.25,
        transition: 'background 0.15s',
    });

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>✕</button>
                <p className="modal-filename">{fileName}</p>

                {renderContent()}

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button
                        onClick={onPrev}
                        disabled={!hasPrev}
                        style={btnStyle(hasPrev)}
                        onMouseEnter={e => { if (hasPrev) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                    >
                        <i className="bi bi-chevron-left" />
                    </button>
                    <button
                        onClick={onNext}
                        disabled={!hasNext}
                        style={btnStyle(hasNext)}
                        onMouseEnter={e => { if (hasNext) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                    >
                        <i className="bi bi-chevron-right" />
                    </button>
                </div>
            </div>
        </div>
    );
}
