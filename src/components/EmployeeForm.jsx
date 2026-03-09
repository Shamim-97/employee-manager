import { useState } from '@wordpress/element';
import { createPortal } from '@wordpress/element';
import {
    ModalHeader,
    ModalTitle,
    ModalFooter,
    Field,
    FieldLabel,
    FieldError,
    FieldDescription,
    Input,
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
    Button,
    Spinner,
} from '@wedevs/plugin-ui';
import PhotoUpload from './PhotoUpload';
import { useEmployees } from '../hooks/useEmployees';
import { useSettings } from '../hooks/useSettings';

const DEPARTMENTS = [ 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Design' ];

export default function EmployeeForm( { employee, onSuccess, onCancel } ) {
    const isEdit = !! employee;
    const { createEmployee, updateEmployee } = useEmployees();
    const { settings } = useSettings();

    const [formData, setFormData] = useState( {
        name:       employee?.name || '',
        email:      employee?.email || '',
        phone:      employee?.phone || '',
        department: employee?.department || '',
        photo_id:   employee?.photo_id || null,
        photo_url:  employee?.photo_url || null,
    } );

    const [errors, setErrors] = useState( {} );
    const [isSaving, setIsSaving] = useState( false );

    const requiredFields = settings?.required_fields || [ 'name', 'email' ];
    const placeholders   = settings?.placeholders    || {};

    const handleChange = ( field, value ) => {
        setFormData( ( prev ) => ( { ...prev, [field]: value } ) );
        if ( errors[ field ] ) {
            setErrors( ( prev ) => ( { ...prev, [field]: null } ) );
        }
    };

    const validate = () => {
        const newErrors = {};

        if ( requiredFields.includes( 'name' ) && ! formData.name.trim() ) {
            newErrors.name = 'Full name is required.';
        }
        if ( requiredFields.includes( 'email' ) ) {
            if ( ! formData.email.trim() ) {
                newErrors.email = 'Email is required.';
            } else if ( ! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( formData.email ) ) {
                newErrors.email = 'Please enter a valid email address.';
            }
        }
        if ( requiredFields.includes( 'phone' ) && ! formData.phone.trim() ) {
            newErrors.phone = 'Phone is required.';
        }
        if ( requiredFields.includes( 'department' ) && ! formData.department ) {
            newErrors.department = 'Department is required.';
        }

        setErrors( newErrors );
        return Object.keys( newErrors ).length === 0;
    };

    const handleSubmit = async () => {
        if ( ! validate() ) return;
        setIsSaving( true );

        try {
            const payload = {
                name:       formData.name,
                email:      formData.email,
                phone:      formData.phone,
                department: formData.department,
                photo_id:   formData.photo_id,
            };

            if ( isEdit ) {
                await updateEmployee( employee.id, payload );
            } else {
                await createEmployee( payload );
            }

            onSuccess();
        } catch ( err ) {
            console.error( '[Employee Manager] Save failed:', err );
            setErrors( { global: err.message || 'An error occurred. Please try again.' } );
        } finally {
            setIsSaving( false );
        }
    };

    const overlayStyle = {
        position:        'fixed',
        inset:           0,
        zIndex:          999999,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        padding:         '1rem',
    };

    const dialogStyle = {
        position:        'relative',
        backgroundColor: '#fff',
        borderRadius:    '8px',
        width:           '100%',
        maxWidth:        '672px',
        maxHeight:       '85vh',
        overflowY:       'auto',
        boxShadow:       '0 25px 50px -12px rgba(0,0,0,0.25)',
    };

    return createPortal(
        <div style={ overlayStyle } onClick={ onCancel }>
            <div style={ dialogStyle } onClick={ ( e ) => e.stopPropagation() }>
                <ModalHeader>
                    <ModalTitle>{ isEdit ? 'Edit Employee' : 'Add New Employee' }</ModalTitle>
                </ModalHeader>

                <div className="space-y-4 p-6">
                    { errors.global && (
                        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                            { errors.global }
                        </div>
                    ) }

                    <Field>
                        <FieldLabel htmlFor="emp-name">
                            Full Name{ requiredFields.includes( 'name' ) && <span className="text-destructive"> *</span> }
                        </FieldLabel>
                        <Input
                            id="emp-name"
                            value={ formData.name }
                            onChange={ ( e ) => handleChange( 'name', e.target.value ) }
                            placeholder={ placeholders.name || 'Enter full name' }
                            className={ errors.name ? 'border-destructive' : '' }
                        />
                        { errors.name && <FieldError>{ errors.name }</FieldError> }
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="emp-email">
                            Email{ requiredFields.includes( 'email' ) && <span className="text-destructive"> *</span> }
                        </FieldLabel>
                        <Input
                            id="emp-email"
                            type="email"
                            value={ formData.email }
                            onChange={ ( e ) => handleChange( 'email', e.target.value ) }
                            placeholder={ placeholders.email || 'Enter email address' }
                            className={ errors.email ? 'border-destructive' : '' }
                        />
                        { errors.email && <FieldError>{ errors.email }</FieldError> }
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="emp-phone">
                            Phone{ requiredFields.includes( 'phone' ) && <span className="text-destructive"> *</span> }
                        </FieldLabel>
                        <Input
                            id="emp-phone"
                            type="tel"
                            value={ formData.phone }
                            onChange={ ( e ) => handleChange( 'phone', e.target.value ) }
                            placeholder={ placeholders.phone || 'Enter phone number' }
                            className={ errors.phone ? 'border-destructive' : '' }
                        />
                        { errors.phone && <FieldError>{ errors.phone }</FieldError> }
                    </Field>

                    <Field>
                        <FieldLabel>
                            Department{ requiredFields.includes( 'department' ) && <span className="text-destructive"> *</span> }
                        </FieldLabel>
                        <Select
                            value={ formData.department }
                            onValueChange={ ( val ) => handleChange( 'department', val ) }
                        >
                            <SelectTrigger className={ errors.department ? 'border-destructive' : '' }>
                                <SelectValue placeholder={ placeholders.department || 'Select department' } />
                            </SelectTrigger>
                            <SelectContent>
                                { DEPARTMENTS.map( ( dep ) => (
                                    <SelectItem key={ dep } value={ dep }>{ dep }</SelectItem>
                                ) ) }
                            </SelectContent>
                        </Select>
                        { errors.department && <FieldError>{ errors.department }</FieldError> }
                    </Field>

                    <Field>
                        <FieldLabel>Profile Photo</FieldLabel>
                        <PhotoUpload
                            photoId={ formData.photo_id }
                            photoUrl={ formData.photo_url }
                            onChange={ ( id, url ) => {
                                handleChange( 'photo_id', id );
                                handleChange( 'photo_url', url );
                            } }
                        />
                        <FieldDescription>Upload a profile photo (JPEG, PNG, GIF). Max 2MB.</FieldDescription>
                    </Field>
                </div>

                <ModalFooter>
                    <Button variant="outline" onClick={ onCancel }>
                        Cancel
                    </Button>
                    <Button onClick={ handleSubmit } disabled={ isSaving }>
                        { isSaving && <Spinner className="mr-2 h-4 w-4" /> }
                        { isEdit ? 'Update Employee' : 'Add Employee' }
                    </Button>
                </ModalFooter>
            </div>
        </div>,
        document.body
    );
}
