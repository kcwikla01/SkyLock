import React from 'react'

type Props = {
    authenticated: boolean
    displayName: string
    onLogout: () => void
    onAboutSite: () => void
    onStatsSite: () => void
}

export default function Header({ authenticated, displayName, onLogout, onAboutSite, onStatsSite }: Props) {
    return (
        <>
            {authenticated && (
                <div className="top-greeting">
                    <div className="hello">
                        Witaj, <span className="nick">{displayName}</span>
                    </div>
                    <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
                        Wyloguj
                    </button>
                    <button className="btn btn-outline-light btn-sm" onClick={onAboutSite}>
                        O stronie
                    </button>
                    <button className="btn btn-outline-light btn-sm" onClick={onStatsSite}>
                        Statystyki
                    </button>
                </div>
            )}

            <header className="header">
                <h1>Skylock</h1>
                <p className="subtitle">Cloud-based multimedia service</p>
            </header>
        </>
    )
}