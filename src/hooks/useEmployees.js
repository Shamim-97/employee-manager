import { useState, useCallback } from '@wordpress/element';

const { restUrl, nonce } = window.employeeManagerData || {};

const headers = {
    'Content-Type': 'application/json',
    'X-WP-Nonce':   nonce,
};

export function useEmployees() {
    const [employees, setEmployees]   = useState( [] );
    const [total, setTotal]           = useState( 0 );
    const [totalPages, setTotalPages] = useState( 0 );
    const [isLoading, setIsLoading]   = useState( false );
    const [error, setError]           = useState( null );

    const fetchEmployees = useCallback( async ( { page = 1, perPage = 10, search = '' } = {} ) => {
        setIsLoading( true );
        setError( null );
        try {
            const params = new URLSearchParams( { page, per_page: perPage, search } );
            const res = await fetch( `${ restUrl }employees?${ params }`, { headers } );
            if ( ! res.ok ) throw new Error( `HTTP ${ res.status }` );
            const data = await res.json();
            setEmployees( data.employees || [] );
            setTotal( data.total || 0 );
            setTotalPages( data.total_pages || 0 );
        } catch ( err ) {
            setError( err.message );
        } finally {
            setIsLoading( false );
        }
    }, [] );

    const createEmployee = useCallback( async ( payload ) => {
        const res = await fetch( `${ restUrl }employees`, {
            method:  'POST',
            headers,
            body:    JSON.stringify( payload ),
        } );
        if ( ! res.ok ) {
            const text = await res.text();
            let message = `HTTP ${ res.status }`;
            try { message = JSON.parse( text ).message || message; } catch ( _ ) {}
            throw new Error( message );
        }
        return res.json();
    }, [] );

    const updateEmployee = useCallback( async ( id, payload ) => {
        const res = await fetch( `${ restUrl }employees/${ id }`, {
            method:  'PUT',
            headers,
            body:    JSON.stringify( payload ),
        } );
        if ( ! res.ok ) {
            const text = await res.text();
            let message = `HTTP ${ res.status }`;
            try { message = JSON.parse( text ).message || message; } catch ( _ ) {}
            throw new Error( message );
        }
        return res.json();
    }, [] );

    const deleteEmployee = useCallback( async ( id ) => {
        const res = await fetch( `${ restUrl }employees/${ id }`, {
            method:  'DELETE',
            headers,
        } );
        if ( ! res.ok ) throw new Error( `HTTP ${ res.status }` );
        return res.json();
    }, [] );

    return {
        employees,
        total,
        totalPages,
        isLoading,
        error,
        fetchEmployees,
        createEmployee,
        updateEmployee,
        deleteEmployee,
    };
}
