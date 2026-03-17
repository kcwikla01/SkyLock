import React from 'react'

type Props = {
    onClose: () => void
}

export default function AboutModal({ onClose }: Props) {
    const overlayStyle: React.CSSProperties = {
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: 16,
    }

    const boxStyle: React.CSSProperties = {
        width: '100%',
        maxWidth: 560,
        boxSizing: 'border-box',
    }

    const headerStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
    }

    const footerStyle: React.CSSProperties = {
        marginTop: 16,
        fontSize: '0.85rem',
        color: 'var(--muted)',
        borderTop: '1px solid rgba(255,255,255,0.04)',
        paddingTop: 12
    }

    return (
        <div style={overlayStyle} role="dialog" aria-modal="true" aria-label="O Skylock" onClick={onClose}>
            <div className="card" style={boxStyle} onClick={e => e.stopPropagation()}>
                <div style={headerStyle}>
                    <h3 style={{ margin: 0 }}>O Skylock</h3>
                    <button className="btn btn-outline-light btn-sm" onClick={onClose} aria-label="Zamknij dialog">Zamknij</button>
                </div>

                <div style={{ lineHeight: 1.45, color: 'var(--text)' }}>
                    <p><strong>Skylock</strong> — cloudowa usługa multimedialna zaprojektowana z myślą o bezpiecznym przechowywaniu i wygodnym udostępnianiu zdjęć, filmów oraz dokumentów.</p>

                    <p>Wersja: 0.1</p>

                    <p>Skylock łączy prosty interfejs z mechanizmami bezpieczeństwa: wszystkie pliki przesyłane są w postaci zaszyfrowanej, mechanizmy autoryzacji ograniczają dostęp do zasobów, a interfejs umożliwia szybkie przeglądanie i pobieranie plików bez ujawniania zawartości w chmurze.</p>

                    <p style={{ marginTop: 8 }}>
                        Jak korzystać: zaloguj się, przejdź do katalogu lub przeciągnij plik, aby go wysłać. Kliknięcie folderu przeładuje zawartość z wybranej ścieżki; kliknięcie pliku rozpocznie bezpieczne pobranie (plik jest odszyfrowywany lokalnie przed pobraniem).
                    </p>

                    <p style={{ marginTop: 8 }}>
                        Zastosowania: prywatne archiwum multimediów, prototyp systemu bezpiecznego dzielenia się zasobami oraz baza do dalszych badań nad UX i bezpieczeństwem przechowywania danych.
                    </p>

                    <div style={footerStyle}>
                        <div>
                            Aplikacja utworzona w ramach pracy magisterskiej — 2025/2026 rok dla Katolickiego Uniwersytetu Lubelskiego w Lublinie.
                        </div>

                        <div style={{ marginTop: 6 }}>
                            Tytuł pracy: Chmurowy serwis multimedialny z bezpiecznym przechowywaniem danych
                        </div>

                        <div style={{ marginTop: 4 }}>
                            Promotor: Dr Viktor Melnyk
                        </div>
                        <div style={{ marginTop: 4 }}>
                            Autor: Kamil Ćwikła
                        </div>

                        <div style={{ marginTop: 8 }}>
                            W razie pytań lub problemów proszę kontaktować się z administratorem systemu.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}