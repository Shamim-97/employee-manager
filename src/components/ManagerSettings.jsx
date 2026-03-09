import { useState, useEffect } from '@wordpress/element';
import { Settings, Button, Spinner } from '@wedevs/plugin-ui';
import { ArrowLeft } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';

const SETTINGS_SCHEMA = [
    {
        id:    'employee_manager',
        type:  'page',
        label: 'Employee Manager',
        children: [
            {
                id:    'form_settings',
                type:  'subpage',
                label: 'Form Settings',
                icon:  'Settings',
                children: [
                    {
                        id:          'required_fields_section',
                        type:        'section',
                        label:       'Required Fields',
                        description: 'Select which fields employees must fill in.',
                        children: [
                            {
                                id:             'required_name_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Require Full Name',
                                dependency_key: 'require_name',
                                default:        true,
                            },
                            {
                                id:             'required_email_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Require Email',
                                dependency_key: 'require_email',
                                default:        true,
                            },
                            {
                                id:             'required_phone_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Require Phone',
                                dependency_key: 'require_phone',
                                default:        false,
                            },
                            {
                                id:             'required_department_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Require Department',
                                dependency_key: 'require_department',
                                default:        false,
                            },
                        ],
                    },
                    {
                        id:          'placeholders_section',
                        type:        'section',
                        label:       'Placeholder Text',
                        description: 'Customize the hint text shown inside each form field.',
                        children: [
                            {
                                id:             'placeholder_name_field',
                                type:           'field',
                                variant:        'text',
                                label:          'Name Placeholder',
                                dependency_key: 'placeholder_name',
                                default:        'Enter full name',
                                placeholder:    'e.g. Enter your full name',
                            },
                            {
                                id:             'placeholder_email_field',
                                type:           'field',
                                variant:        'text',
                                label:          'Email Placeholder',
                                dependency_key: 'placeholder_email',
                                default:        'Enter email address',
                                placeholder:    'e.g. you@company.com',
                            },
                            {
                                id:             'placeholder_phone_field',
                                type:           'field',
                                variant:        'text',
                                label:          'Phone Placeholder',
                                dependency_key: 'placeholder_phone',
                                default:        'Enter phone number',
                                placeholder:    'e.g. +1 555 000 0000',
                            },
                            {
                                id:             'placeholder_department_field',
                                type:           'field',
                                variant:        'text',
                                label:          'Department Placeholder',
                                dependency_key: 'placeholder_department',
                                default:        'Select department',
                                placeholder:    'e.g. Select your team',
                            },
                        ],
                    },
                ],
            },
            {
                id:    'display_settings',
                type:  'subpage',
                label: 'Display Settings',
                icon:  'Eye',
                children: [
                    {
                        id:    'photo_section',
                        type:  'section',
                        label: 'Profile Photo',
                        children: [
                            {
                                id:             'enable_photo_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Enable Photo Upload',
                                description:    'Allow uploading a profile photo for each employee.',
                                dependency_key: 'enable_photo_upload',
                                default:        true,
                            },
                        ],
                    },
                    {
                        id:          'visible_fields_section',
                        type:        'section',
                        label:       'Visible Fields',
                        description: 'Control which fields appear in the employee form.',
                        children: [
                            {
                                id:             'show_phone_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Show Phone Field',
                                dependency_key: 'show_phone',
                                default:        true,
                            },
                            {
                                id:             'show_department_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Show Department Field',
                                dependency_key: 'show_department',
                                default:        true,
                            },
                            {
                                id:             'show_photo_field',
                                type:           'field',
                                variant:        'switch',
                                label:          'Show Photo Field',
                                dependency_key: 'show_photo',
                                default:        true,
                                dependencies: [
                                    { key: 'enable_photo_upload', value: true, comparison: '=' },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
];

export default function ManagerSettings( { onBack } ) {
    const { settings, saveSettings, isLoading, isSaving } = useSettings();
    const [values, setValues] = useState( {} );

    // Map API settings format → schema dependency_key format
    useEffect( () => {
        if ( ! settings ) return;
        setValues( {
            require_name:           settings.required_fields?.includes( 'name' ) ?? true,
            require_email:          settings.required_fields?.includes( 'email' ) ?? true,
            require_phone:          settings.required_fields?.includes( 'phone' ) ?? false,
            require_department:     settings.required_fields?.includes( 'department' ) ?? false,
            placeholder_name:       settings.placeholders?.name || 'Enter full name',
            placeholder_email:      settings.placeholders?.email || 'Enter email address',
            placeholder_phone:      settings.placeholders?.phone || 'Enter phone number',
            placeholder_department: settings.placeholders?.department || 'Select department',
            enable_photo_upload:    settings.enable_photo_upload ?? true,
            show_phone:             settings.visible_fields?.includes( 'phone' ) ?? true,
            show_department:        settings.visible_fields?.includes( 'department' ) ?? true,
            show_photo:             settings.visible_fields?.includes( 'photo' ) ?? true,
        } );
    }, [ settings ] );

    const handleChange = ( scopeId, key, value ) => {
        setValues( ( prev ) => ( { ...prev, [key]: value } ) );
    };

    const handleSave = async ( scopeId, pageValues ) => {
        const apiSettings = {
            required_fields: [
                ...( pageValues.require_name ? [ 'name' ] : [] ),
                ...( pageValues.require_email ? [ 'email' ] : [] ),
                ...( pageValues.require_phone ? [ 'phone' ] : [] ),
                ...( pageValues.require_department ? [ 'department' ] : [] ),
            ],
            placeholders: {
                name:       pageValues.placeholder_name || 'Enter full name',
                email:      pageValues.placeholder_email || 'Enter email address',
                phone:      pageValues.placeholder_phone || 'Enter phone number',
                department: pageValues.placeholder_department || 'Select department',
            },
            enable_photo_upload: pageValues.enable_photo_upload ?? true,
            visible_fields: [
                'name',
                'email',
                ...( pageValues.show_phone ? [ 'phone' ] : [] ),
                ...( pageValues.show_department ? [ 'department' ] : [] ),
                ...( pageValues.show_photo && pageValues.enable_photo_upload ? [ 'photo' ] : [] ),
            ],
        };
        await saveSettings( apiSettings );
    };

    if ( isLoading ) {
        return (
            <div className="flex justify-center items-center h-64">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex items-center gap-3 mb-6">
                <Button variant="ghost" size="sm" onClick={ onBack }>
                    <ArrowLeft size={ 16 } className="mr-2" />
                    Back to Employees
                </Button>
                <h1 className="text-xl font-semibold">Manager Settings</h1>
            </div>

            <Settings
                schema={ SETTINGS_SCHEMA }
                values={ values }
                title="Employee Manager"
                onChange={ handleChange }
                onSave={ handleSave }
                loading={ isSaving }
                renderSaveButton={ ( { dirty, onSave } ) => (
                    <Button onClick={ onSave } disabled={ ! dirty || isSaving }>
                        { isSaving && <Spinner className="mr-2 h-4 w-4" /> }
                        Save Settings
                    </Button>
                ) }
            />
        </div>
    );
}
