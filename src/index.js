import { createRoot } from '@wordpress/element';
import App from './App';
import '@wedevs/plugin-ui/styles.css';

const container = document.getElementById( 'employee-manager-app' );
if ( container ) {
    const root = createRoot( container );
    root.render( <App /> );
}
