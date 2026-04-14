import { serverUrl } from "@/apis/axios"


const ImageView = ({
    image,
    alt,
    className,
    onError,
    byURL = false
}) => {
    if (!image.storedName || !image.url || !serverUrl) {
        return null
    }
    
    const req = byURL ? `${serverUrl}/images${image.url}` : `${serverUrl}/images/${image.storedName}`
    
    return (
        <img
            src={req}
            alt={alt}
            className={className}
            onError={onError}
        />
    )
}

export default ImageView;