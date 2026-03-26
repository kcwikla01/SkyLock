import React from 'react'

type Props = {
    onClose: () => void
}

export default function AboutModal({ onClose }: Props) {
    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
                padding: 16,
            }}
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div
                className="card"
                style={{
                    width: '100%',
                    maxWidth: 540,
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                }}>
                    <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem' }}>O Skylock</h3>
                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={onClose}
                    >
                        Zamknij
                    </button>
                </div>

                {/* Treść */}
                <div style={{ color: '#d0d8f0', lineHeight: 1.6, fontSize: '0.92rem' }}>
                    <p style={{ margin: '0 0 10px' }}>
                        <strong style={{ color: '#fff' }}>Skylock</strong> — cloudowa usługa multimedialna zaprojektowana z myślą o bezpiecznym przechowywaniu i wygodnym udostępnianiu zdjęć, filmów oraz dokumentów.
                    </p>
                    <p style={{ margin: '0 0 10px' }}>
                        <strong style={{ color: '#b0bad8' }}>Wersja:</strong> <span style={{ color: '#fff' }}>0.1</span>
                    </p>
                    <p style={{ margin: '0 0 10px' }}>
                        Skylock łączy prosty interfejs z mechanizmami bezpieczeństwa: wszystkie pliki przesyłane są w postaci zaszyfrowanej, mechanizmy autoryzacji ograniczają dostęp do zasobów, a interfejs umożliwia szybkie przeglądanie i pobieranie plików bez ujawniania zawartości w chmurze.
                    </p>
                    <p style={{ margin: '0 0 10px' }}>
                        <strong style={{ color: '#b0bad8' }}>Jak korzystać:</strong> zaloguj się, przejdź do katalogu lub przeciągnij plik, aby go wysłać. Kliknięcie folderu przeładuje zawartość z wybranej ścieżki; kliknięcie pliku rozpocznie bezpieczne pobranie.
                    </p>
                    <p style={{ margin: '0 0 10px' }}>
                        <strong style={{ color: '#b0bad8' }}>Zastosowania:</strong> prywatne archiwum multimediów, prototyp systemu bezpiecznego dzielenia się zasobami oraz baza do dalszych badań nad UX i bezpieczeństwem przechowywania danych.
                    </p>
                </div>

                {/* Footer */}
                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    paddingTop: 12,
                    fontSize: '0.82rem',
                    color: '#7a85a8',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                }}>
                    <span>Aplikacja utworzona w ramach pracy magisterskiej — 2025/2026, KUL Lublin</span>
                    <span>Tytuł: <span style={{ color: '#b0bad8' }}>Chmurowy serwis multimedialny z bezpiecznym przechowywaniem danych</span></span>
                    <span>Promotor: <span style={{ color: '#b0bad8' }}>Dr Viktor Melnyk</span></span>
                    <span>Autor: <span style={{ color: '#b0bad8' }}>Kamil Ćwikła</span></span>
                </div>
            </div>
        </div>
    )
}