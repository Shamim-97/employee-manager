import { useState, Component } from '@wordpress/element';
import { ThemeProvider } from '@wedevs/plugin-ui';
import EmployeeList from './components/EmployeeList';
import ManagerSettings from './components/ManagerSettings';

class ErrorBoundary extends Component {
    constructor( props ) {
        super( props );
        this.state = { error: null };
    }
    static getDerivedStateFromError( error ) {
        return { error };
    }
    render() {
        if ( this.state.error ) {
            return (
                <div style={ { padding: 24, color: 'red', fontFamily: 'monospace', whiteSpace: 'pre-wrap' } }>
                    <strong>Employee Manager Error:</strong>{ '\n' }
                    { this.state.error?.message }{ '\n\n' }
                    { this.state.error?.stack }
                </div>
            );
        }
        return this.props.children;
    }
}

export default function App() {
    const [currentView, setCurrentView] = useState( 'employees' );

    return (
        <ErrorBoundary>
            <ThemeProvider defaultTheme="light">
                { currentView === 'employees' ? (
                    <EmployeeList onNavigateSettings={ () => setCurrentView( 'settings' ) } />
                ) : (
                    <ManagerSettings onBack={ () => setCurrentView( 'employees' ) } />
                ) }
            </ThemeProvider>
        </ErrorBoundary>
    );
}
