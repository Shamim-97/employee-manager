import { useRef } from '@wordpress/element';
import { Button } from '@wedevs/plugin-ui';
import { Upload, X } from 'lucide-react';

export default function PhotoUpload( { photoId, photoUrl, onChange } ) {
    const mediaFrameRef = useRef( null );

    const openMediaLibrary = () => {
        if ( ! window.wp || ! window.wp.media ) {
            console.error( 'wp.media is not available. Make sure media scripts are enqueued.' );
            return;
        }

        if ( ! mediaFrameRef.current ) {
            mediaFrameRef.current = window.wp.media( {
                title:   'Select Profile Photo',
                button:  { text: 'Use this photo' },
                multiple: false,
                library: { type: 'image' },
            } );

            mediaFrameRef.current.on( 'select', () => {
                const attachment = mediaFrameRef.current
                    .state()
                    .get( 'selection' )
                    .first()
                    .toJSON();
                const url = attachment.sizes?.thumbnail?.url || attachment.url;
                onChange( attachment.id, url );
            } );
        }

        mediaFrameRef.current.open();
    };

    const removePhoto = ( e ) => {
        e.stopPropagation();
        onChange( null, null );
    };

    return (
        <div className="flex items-center gap-4">
            { photoUrl ? (
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-border">
                    <img src={ photoUrl } alt="Profile" className="w-full h-full object-cover" />
                    <button
                        type="button"
                        onClick={ removePhoto }
                        className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center hover:bg-destructive/80"
                        aria-label="Remove photo"
                    >
                        <X size={ 12 } />
                    </button>
                </div>
            ) : (
                <div
                    className="w-20 h-20 rounded-full border-2 border-dashed border-border flex items-center justify-center bg-muted cursor-pointer hover:border-primary transition-colors"
                    onClick={ openMediaLibrary }
                >
                    <Upload size={ 24 } className="text-muted-foreground" />
                </div>
            ) }
            <Button type="button" variant="outline" size="sm" onClick={ openMediaLibrary }>
                { photoUrl ? 'Change Photo' : 'Upload Photo' }
            </Button>
        </div>
    );
}
