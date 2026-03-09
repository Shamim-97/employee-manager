import { useState, useEffect, useCallback } from '@wordpress/element';

const { restUrl, nonce } = window.employeeManagerData || {};

const headers = {
    'Content-Type': 'application/json',
    'X-WP-Nonce':   nonce,
};

export function useSettings() {
    const [settings, setSettings] = useState( null );
    const [isLoading, setIsLoading] = useState( true );
    const [isSaving, setIsSaving]   = useState( false );

    useEffect( () => {
        fetch( `${ restUrl }settings`, { headers } )
            .then( ( r ) => r.json() )
            .then( ( data ) => setSettings( data ) )
            .catch( console.error )
            .finally( () => setIsLoading( false ) );
    }, [] );

    const saveSettings = useCallback( async ( payload ) => {
        setIsSaving( true );
        try {
            const res = await fetch( `${ restUrl }settings`, {
                method:  'POST',
                headers,
                body:    JSON.stringify( payload ),
            } );
            if ( ! res.ok ) throw new Error( `HTTP ${ res.status }` );
            const updated = await res.json();
            setSettings( updated );
        } finally {
            setIsSaving( false );
        }
    }, [] );

    return { settings, isLoading, isSaving, saveSettings };
}
