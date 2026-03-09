<?php
class Employee_Manager_Settings {
    const OPTION_KEY = 'employee_manager_settings';

    public static function get_defaults() {
        return [
            'required_fields'     => [ 'name', 'email' ],
            'placeholders'        => [
                'name'       => 'Enter full name',
                'email'      => 'Enter email address',
                'phone'      => 'Enter phone number',
                'department' => 'Select department',
            ],
            'enable_photo_upload' => true,
            'visible_fields'      => [ 'name', 'email', 'phone', 'department', 'photo' ],
        ];
    }

    public static function get() {
        $saved = get_option( self::OPTION_KEY, [] );
        return wp_parse_args( $saved, self::get_defaults() );
    }

    public static function save( $data ) {
        return update_option( self::OPTION_KEY, $data );
    }
}
