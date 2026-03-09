<?php
/**
 * Plugin Name: Employee Manager
 * Description: Full CRUD employee management with plugin-ui DataViews, DataForm, and Settings.
 * Version: 1.0.0
 * Text Domain: employee-manager
 */

defined( 'ABSPATH' ) || exit;

define( 'EMPLOYEE_MANAGER_PATH', plugin_dir_path( __FILE__ ) );
define( 'EMPLOYEE_MANAGER_URL',  plugin_dir_url( __FILE__ ) );
define( 'EMPLOYEE_MANAGER_VERSION', '1.0.0' );

require_once EMPLOYEE_MANAGER_PATH . 'includes/class-employee-cpt.php';
require_once EMPLOYEE_MANAGER_PATH . 'includes/class-rest-api.php';
require_once EMPLOYEE_MANAGER_PATH . 'includes/class-settings.php';

// Boot
Employee_Manager_CPT::init();
Employee_Manager_REST::init();

// Enqueue React app on admin page
add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( $hook !== 'toplevel_page_employee-manager' ) return;

    // Load WordPress media library
    wp_enqueue_media();

    $asset_file = EMPLOYEE_MANAGER_PATH . 'build/index.asset.php';
    $asset      = file_exists( $asset_file ) ? require $asset_file : [ 'dependencies' => [], 'version' => EMPLOYEE_MANAGER_VERSION ];

    wp_enqueue_script(
        'employee-manager-app',
        EMPLOYEE_MANAGER_URL . 'build/index.js',
        $asset['dependencies'],
        $asset['version'],
        true
    );

    wp_enqueue_style(
        'employee-manager-app',
        EMPLOYEE_MANAGER_URL . 'build/index.css',
        [],
        $asset['version']
    );

    // Pass data to JS
    wp_localize_script( 'employee-manager-app', 'employeeManagerData', [
        'restUrl'    => esc_url_raw( rest_url( 'employee-manager/v1/' ) ),
        'nonce'      => wp_create_nonce( 'wp_rest' ),
        'uploadsUrl' => wp_upload_dir()['baseurl'],
    ] );
} );

// Register admin menu page
add_action( 'admin_menu', function () {
    add_menu_page(
        __( 'Employee Manager', 'employee-manager' ),
        __( 'Employees', 'employee-manager' ),
        'manage_options',
        'employee-manager',
        function () {
            echo '<div id="employee-manager-app"></div>';
        },
        'dashicons-groups',
        30
    );
} );
