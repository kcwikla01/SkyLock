import React, { useRef } from 'react';
import { FileDto, getId, getName } from '../types';
import FileTile from '../Components/FileTile';
import FolderTile from '../Components/FolderTile';
import PreviewModal from '../Components/PreviewModal';
import { useThumbnails } from '../hooks/useThumbnails';
import { usePreview } from '../hooks/usePreview';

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

export default function FileList({
    files, busyId, busyUpload, sub, onDownload, onDelete, onUpload,
    directories = [], currentPath = '\\', getToken, onFolderClick, onBack, onCreateFolder,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const thumbnails = useThumbnails({ files, sub, getToken });
    const { previewFile, previewUrl, previewPdfPages, previewText, hasNext, hasPrev, openFile, closeViewer, goNext, goPrev } = usePreview({ files, getToken, sub });

    return (
        <section className="card" style={{ minHeight: '70vh' }}>
            <div className="card-header-row">
                <h2>Twoje pliki</h2>
                <div className="card-actions">
                    <button className="btn btn-primary btn-sm" title="StworzFolder" onClick={onCreateFolder}>
                        <i className="bi bi-folder-plus" />
                    </button>
                    <button className="btn btn-primary btn-sm" title="Wróć wyżej" onClick={onBack}>
                        <i className="bi bi-arrow-left" />
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => fileInputRef.current?.click()} disabled={busyUpload}>
                        {busyUpload ? 'Wysyłanie…' : 'Upload'}
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        onChange={(e) => { const file = e.target.files?.[0]; if (file) onUpload(file); e.target.value = ''; }}
                        style={{ display: 'none' }}
                    />
                </div>
            </div>

            <div className="tiles">
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10px 0', marginBottom: '10px', fontSize: '1.2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <strong style={{ color: '#888' }}>Ścieżka:</strong>
                    <span style={{ color: '#ffc107', marginLeft: '10px' }}>
                        {currentPath === '' ? '/' : `/${currentPath}`}
                    </span>
                </div>

                {directories.map((dirName, i) => (
                    <FolderTile key={`folder-${i}`} name={dirName} onClick={onFolderClick} />
                ))}

                {files.map((f, i) => {
                    const id = getId(f) ?? String(i);
                    return (
                        <FileTile
                            key={id}
                            file={f}
                            id={id}
                            name={getName(f)}
                            isBusy={busyId === id}
                            thumbnailUrl={thumbnails[id]}
                            onDownload={onDownload}
                            onDelete={onDelete}
                            onPreview={openFile}
                        />
                    );
                })}
            </div>

            <PreviewModal
                previewFile={previewFile}
                previewUrl={previewUrl}
                previewPdfPages={previewPdfPages}
                previewText={previewText}
                hasNext={hasNext}
                hasPrev={hasPrev}
                onClose={closeViewer}
                onNext={goNext}
                onPrev={goPrev}
            />
        </section>
    );
}
