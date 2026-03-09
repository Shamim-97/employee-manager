<?php
class Employee_Manager_REST {
    const NAMESPACE = 'employee-manager/v1';

    public static function init() {
        add_action( 'rest_api_init', [ __CLASS__, 'register_routes' ] );
    }

    public static function register_routes() {
        // Employees collection
        register_rest_route( self::NAMESPACE, '/employees', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ __CLASS__, 'get_employees' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
                'args'                => [
                    'page'     => [ 'default' => 1, 'sanitize_callback' => 'absint' ],
                    'per_page' => [ 'default' => 10, 'sanitize_callback' => 'absint' ],
                    'search'   => [ 'default' => '', 'sanitize_callback' => 'sanitize_text_field' ],
                ],
            ],
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ __CLASS__, 'create_employee' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
        ] );

        // Single employee
        register_rest_route( self::NAMESPACE, '/employees/(?P<id>\d+)', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ __CLASS__, 'get_employee' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
            [
                'methods'             => WP_REST_Server::EDITABLE,
                'callback'            => [ __CLASS__, 'update_employee' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
            [
                'methods'             => WP_REST_Server::DELETABLE,
                'callback'            => [ __CLASS__, 'delete_employee' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
        ] );

        // Settings
        register_rest_route( self::NAMESPACE, '/settings', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ __CLASS__, 'get_settings' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ __CLASS__, 'save_settings' ],
                'permission_callback' => [ __CLASS__, 'check_permission' ],
            ],
        ] );
    }

    public static function check_permission() {
        return current_user_can( 'manage_options' );
    }

    /**
     * Format a post into an employee response object.
     */
    private static function format_employee( $post ) {
        $photo_id  = (int) get_post_meta( $post->ID, '_employee_photo_id', true );
        $photo_url = '';

        if ( $photo_id ) {
            $src = wp_get_attachment_image_src( $photo_id, 'thumbnail' );
            if ( $src ) {
                $photo_url = $src[0];
            }
        }

        return [
            'id'         => $post->ID,
            'name'       => $post->post_title,
            'email'      => get_post_meta( $post->ID, '_employee_email', true ),
            'phone'      => get_post_meta( $post->ID, '_employee_phone', true ),
            'department' => get_post_meta( $post->ID, '_employee_department', true ),
            'photo_id'   => $photo_id ?: null,
            'photo_url'  => $photo_url,
        ];
    }

    public static function get_employees( WP_REST_Request $request ) {
        $page     = $request->get_param( 'page' );
        $per_page = $request->get_param( 'per_page' );
        $search   = $request->get_param( 'search' );

        $args = [
            'post_type'      => 'employee',
            'post_status'    => 'publish',
            'posts_per_page' => $per_page,
            'paged'          => $page,
            'orderby'        => 'title',
            'order'          => 'ASC',
        ];

        if ( ! empty( $search ) ) {
            $args['s'] = $search;
        }

        $query = new WP_Query( $args );
        $employees = [];

        foreach ( $query->posts as $post ) {
            $employees[] = self::format_employee( $post );
        }

        return rest_ensure_response( [
            'employees'   => $employees,
            'total'       => (int) $query->found_posts,
            'total_pages' => (int) $query->max_num_pages,
        ] );
    }

    public static function get_employee( WP_REST_Request $request ) {
        $post = get_post( (int) $request->get_param( 'id' ) );

        if ( ! $post || $post->post_type !== 'employee' ) {
            return new WP_Error( 'not_found', __( 'Employee not found.', 'employee-manager' ), [ 'status' => 404 ] );
        }

        return rest_ensure_response( self::format_employee( $post ) );
    }

    public static function create_employee( WP_REST_Request $request ) {
        $body = $request->get_json_params();

        $name = sanitize_text_field( $body['name'] ?? '' );
        if ( empty( $name ) ) {
            return new WP_Error( 'missing_name', __( 'Name is required.', 'employee-manager' ), [ 'status' => 400 ] );
        }

        $post_id = wp_insert_post( [
            'post_type'   => 'employee',
            'post_status' => 'publish',
            'post_title'  => $name,
        ] );

        if ( is_wp_error( $post_id ) ) {
            return new WP_Error( 'create_failed', $post_id->get_error_message(), [ 'status' => 500 ] );
        }

        self::save_employee_meta( $post_id, $body );

        return new WP_REST_Response( self::format_employee( get_post( $post_id ) ), 201 );
    }

    public static function update_employee( WP_REST_Request $request ) {
        $id   = (int) $request->get_param( 'id' );
        $post = get_post( $id );

        if ( ! $post || $post->post_type !== 'employee' ) {
            return new WP_Error( 'not_found', __( 'Employee not found.', 'employee-manager' ), [ 'status' => 404 ] );
        }

        $body = $request->get_json_params();
        $name = sanitize_text_field( $body['name'] ?? '' );

        if ( ! empty( $name ) ) {
            wp_update_post( [ 'ID' => $id, 'post_title' => $name ] );
        }

        self::save_employee_meta( $id, $body );

        return rest_ensure_response( self::format_employee( get_post( $id ) ) );
    }

    public static function delete_employee( WP_REST_Request $request ) {
        $id   = (int) $request->get_param( 'id' );
        $post = get_post( $id );

        if ( ! $post || $post->post_type !== 'employee' ) {
            return new WP_Error( 'not_found', __( 'Employee not found.', 'employee-manager' ), [ 'status' => 404 ] );
        }

        $deleted = wp_delete_post( $id, true );

        if ( ! $deleted ) {
            return new WP_Error( 'delete_failed', __( 'Could not delete employee.', 'employee-manager' ), [ 'status' => 500 ] );
        }

        return rest_ensure_response( [ 'deleted' => true, 'id' => $id ] );
    }

    private static function save_employee_meta( $post_id, $data ) {
        if ( isset( $data['email'] ) ) {
            update_post_meta( $post_id, '_employee_email', sanitize_email( $data['email'] ) );
        }
        if ( isset( $data['phone'] ) ) {
            update_post_meta( $post_id, '_employee_phone', sanitize_text_field( $data['phone'] ) );
        }
        if ( isset( $data['department'] ) ) {
            update_post_meta( $post_id, '_employee_department', sanitize_text_field( $data['department'] ) );
        }
        if ( array_key_exists( 'photo_id', $data ) ) {
            update_post_meta( $post_id, '_employee_photo_id', absint( $data['photo_id'] ?? 0 ) );
        }
    }

    public static function get_settings( WP_REST_Request $request ) {
        return rest_ensure_response( Employee_Manager_Settings::get() );
    }

    public static function save_settings( WP_REST_Request $request ) {
        $body = $request->get_json_params();

        // Sanitize and validate incoming settings
        $settings = [];

        if ( isset( $body['required_fields'] ) && is_array( $body['required_fields'] ) ) {
            $allowed = [ 'name', 'email', 'phone', 'department' ];
            $settings['required_fields'] = array_values( array_intersect( $body['required_fields'], $allowed ) );
        }

        if ( isset( $body['placeholders'] ) && is_array( $body['placeholders'] ) ) {
            $settings['placeholders'] = [
                'name'       => sanitize_text_field( $body['placeholders']['name'] ?? '' ),
                'email'      => sanitize_text_field( $body['placeholders']['email'] ?? '' ),
                'phone'      => sanitize_text_field( $body['placeholders']['phone'] ?? '' ),
                'department' => sanitize_text_field( $body['placeholders']['department'] ?? '' ),
            ];
        }

        if ( isset( $body['enable_photo_upload'] ) ) {
            $settings['enable_photo_upload'] = (bool) $body['enable_photo_upload'];
        }

        if ( isset( $body['visible_fields'] ) && is_array( $body['visible_fields'] ) ) {
            $allowed = [ 'name', 'email', 'phone', 'department', 'photo' ];
            $settings['visible_fields'] = array_values( array_intersect( $body['visible_fields'], $allowed ) );
        }

        // Merge with existing to preserve unset keys
        $existing = Employee_Manager_Settings::get();
        $merged   = array_merge( $existing, $settings );

        Employee_Manager_Settings::save( $merged );

        return rest_ensure_response( Employee_Manager_Settings::get() );
    }
}
