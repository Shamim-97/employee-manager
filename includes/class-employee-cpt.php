<?php
class Employee_Manager_CPT {
    public static function init() {
        add_action( 'init', [ __CLASS__, 'register_cpt' ] );
    }

    public static function register_cpt() {
        register_post_type( 'employee', [
            'labels'       => [
                'name'          => __( 'Employees', 'employee-manager' ),
                'singular_name' => __( 'Employee', 'employee-manager' ),
            ],
            'public'       => false,
            'show_ui'      => false,
            'show_in_rest' => true,
            'supports'     => [ 'title', 'custom-fields' ],
        ] );

        // Register meta fields for REST API visibility
        $meta_fields = [ '_employee_email', '_employee_phone', '_employee_department', '_employee_photo_id' ];
        foreach ( $meta_fields as $key ) {
            register_post_meta( 'employee', $key, [
                'show_in_rest'  => true,
                'single'        => true,
                'type'          => ( $key === '_employee_photo_id' ) ? 'integer' : 'string',
                'auth_callback' => function () { return current_user_can( 'edit_posts' ); },
            ] );
        }
    }
}
