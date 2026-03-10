import { useState, useEffect } from 'react'

export default function InstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState(null)
    const [showBanner, setShowBanner] = useState(false)
    const [isIOS, setIsIOS] = useState(false)

    useEffect(() => {
        // Check if iOS
        const ua = window.navigator.userAgent
        const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !window.MSStream
        setIsIOS(isIOSDevice)

        // Check if already installed
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches
            || window.navigator.standalone === true
        if (isStandalone) return

        // Android / Chrome: use beforeinstallprompt event
        const handler = (e) => {
            e.preventDefault()
            setDeferredPrompt(e)
            setShowBanner(true)
        }

        window.addEventListener('beforeinstallprompt', handler)

        // iOS: show custom instructions
        if (isIOSDevice) {
            const dismissed = localStorage.getItem('pwa-ios-dismissed')
            if (!dismissed) {
                setShowBanner(true)
            }
        }

        return () => window.removeEventListener('beforeinstallprompt', handler)
    }, [])

    const handleInstall = async () => {
        if (!deferredPrompt) return
        deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice
        if (outcome === 'accepted') {
            setShowBanner(false)
        }
        setDeferredPrompt(null)
    }

    const handleDismiss = () => {
        setShowBanner(false)
        if (isIOS) {
            localStorage.setItem('pwa-ios-dismissed', 'true')
        }
    }

    if (!showBanner) return null

    return (
        <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 10000,
            padding: '16px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 -4px 20px rgba(124,58,237,0.4)',
            animation: 'slideUp 0.4s ease-out',
        }}>
            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>

            <div style={{ fontSize: '2rem' }}>📲</div>

            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>
                    Install WARUNK STRATEGI POS
                </div>
                {isIOS ? (
                    <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                        Ketuk <strong>Share</strong> lalu <strong>"Add to Home Screen"</strong>
                    </div>
                ) : (
                    <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                        Pasang aplikasi ini di HP kamu untuk akses cepat
                    </div>
                )}
            </div>

            {!isIOS && (
                <button
                    onClick={handleInstall}
                    style={{
                        background: '#fff',
                        color: '#7c3aed',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Install
                </button>
            )}

            <button
                onClick={handleDismiss}
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255,255,255,0.7)',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    padding: '4px',
                    lineHeight: 1,
                }}
                aria-label="Tutup"
            >
                ✕
            </button>
        </div>
    )
}
