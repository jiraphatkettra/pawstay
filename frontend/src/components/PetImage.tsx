import { useEffect, useRef, useState } from 'react'
import { Cat, Dog, PawPrint } from 'lucide-react'

export interface PetImageProps {
  src: string
  alt: string
  species?: 'cat' | 'dog'
  width?: number
  height?: number
  className?: string
  containerClassName?: string
  loading?: 'lazy' | 'eager'
}

/**
 * Image component with a cute cat/dog silhouette loading placeholder.
 * Designed for room photos, pet profiles, and Cloudflare R2 media so slow network
 * loads feel warm and branded instead of showing empty grey rectangles.
 */
export default function PetImage({
  src,
  alt,
  species = 'cat',
  width,
  height,
  className = '',
  containerClassName = '',
  loading = 'lazy',
}: PetImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    } else {
      setLoaded(false)
    }
  }, [src])

  const Icon = species === 'dog' ? Dog : Cat

  return (
    <div className={`relative h-full w-full overflow-hidden ${containerClassName}`}>
      {/* Cute pet placeholder visible while R2 / network image is downloading */}
      {(!loaded || failed) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#e6f6fb] via-[#fbfaf7] to-[#fff1e6]"
        >
          <div
            className={`animate-pet-bob flex h-12 w-12 items-center justify-center rounded-full ${
              species === 'dog'
                ? 'bg-[#ffede4] text-coral'
                : 'bg-sky text-aqua-deep'
            }`}
          >
            <Icon className="h-6 w-6" />
          </div>
          {failed ? (
            <span className="text-[11px] font-medium text-muted">ไม่พบไฟล์รูปภาพ</span>
          ) : (
            <div className="flex items-center gap-1">
              {[0, 160, 320].map((delay, idx) => (
                <PawPrint
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className={`animate-paw-step h-3 w-3 ${
                    idx === 1 ? 'text-coral' : 'text-aqua'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!failed && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  )
}
