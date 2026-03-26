import React from 'react'

type Props = {
    onLogin: () => void
}

export default function LoginPage({ onLogin }: Props) {
    return (
        <div className="login-page">
            <div className="login-logo">🔒</div>

            <div className="login-hero">
                <h1 className="login-title">Witaj w Skylock</h1>
                <p className="login-subtitle">
                    Bezpieczne przechowywanie i udostępnianie plików w chmurze. Wszystkie dane szyfrowane po stronie klienta.
                </p>
            </div>

            <div className="login-btn-wrapper">
                <button className="login-btn" onClick={onLogin}>
                    Zaloguj się
                </button>
                <p className="login-sso-note">Logowanie obsługiwane przez Keycloak</p>
            </div>

            <div className="login-features">
                {[
                    { icon: '🔐', label: 'Szyfrowanie E2E' },
                    { icon: '☁️', label: 'Przechowywanie w chmurze' },
                    { icon: '📁', label: 'Organizacja folderów' },
                    { icon: '⚡', label: 'Szybki dostęp' },
                ].map(({ icon, label }) => (
                    <div key={label} className="login-feature-pill">
                        <span>{icon}</span>
                        {label}
                    </div>
                ))}
            </div>
        </div>
    )
}