import { useState, useCallback } from 'react'

export function useGeolocation() {
    const [location, setLocation] = useState(null) // { lat, lng, accuracy }
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const getLocation = useCallback(() => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                const err = 'Browser tidak mendukung Geolocation'
                setError(err)
                reject(new Error(err))
                return
            }

            setLoading(true)
            setError(null)

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const loc = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: Math.round(position.coords.accuracy),
                    }
                    setLocation(loc)
                    setLoading(false)
                    resolve(loc)
                },
                (err) => {
                    let msg = 'Gagal mendapatkan lokasi'
                    if (err.code === 1) msg = 'Izin lokasi ditolak. Mohon aktifkan izin lokasi di browser.'
                    if (err.code === 2) msg = 'Lokasi tidak tersedia. Pastikan GPS aktif.'
                    if (err.code === 3) msg = 'Timeout. Gagal mendapatkan lokasi, coba lagi.'
                    setError(msg)
                    setLoading(false)
                    reject(new Error(msg))
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0,
                }
            )
        })
    }, [])

    return { location, error, loading, getLocation }
}

// Haversine formula - hitung jarak dua koordinat dalam meter
export function hitungJarak(lat1, lon1, lat2, lon2) {
    const R = 6371000
    const toRad = (deg) => deg * (Math.PI / 180)
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}
