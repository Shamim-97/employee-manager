import { useState, useEffect } from '@wordpress/element';
import {
    DataViews,
    Button,
    Badge,
    Avatar,
    AvatarImage,
    AvatarFallback,
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
    AlertDialogCancel,
    Spinner,
} from '@wedevs/plugin-ui';
import { Plus, Pencil, Trash2, Settings } from 'lucide-react';
import EmployeeForm from './EmployeeForm';
import { useEmployees } from '../hooks/useEmployees';

const DEPARTMENTS = [ 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations', 'Design' ];

export default function EmployeeList( { onNavigateSettings } ) {
    const { employees, total, totalPages, isLoading, fetchEmployees, deleteEmployee } = useEmployees();

    // DataViews state — must include all 7 required keys
    const [view, setView] = useState( {
        type: 'table',
        page: 1,
        perPage: 10,
        sort: {},
        filters: [],
        search: '',
        fields: [ 'photo', 'name', 'email', 'phone', 'department' ],
    } );

    const [isFormOpen, setIsFormOpen] = useState( false );
    const [editingEmployee, setEditingEmployee] = useState( null );
    const [deletingEmployee, setDeletingEmployee] = useState( null );
    const [selection, setSelection] = useState( [] );

    useEffect( () => {
        fetchEmployees( { page: view.page, perPage: view.perPage, search: view.search } );
    }, [ view.page, view.perPage, view.search ] );

    const fields = [
        {
            id: 'photo',
            label: 'Photo',
            render: ( { item } ) => (
                <Avatar>
                    { item.photo_url ? (
                        <AvatarImage src={ item.photo_url } alt={ item.name } />
                    ) : (
                        <AvatarFallback>{ item.name?.charAt( 0 )?.toUpperCase() || '?' }</AvatarFallback>
                    ) }
                </Avatar>
            ),
        },
        {
            id: 'name',
            label: 'Full Name',
            enableSorting: true,
            render: ( { item } ) => <span className="font-medium">{ item.name }</span>,
        },
        {
            id: 'email',
            label: 'Email',
            render: ( { item } ) => (
                <a href={ `mailto:${ item.email }` } className="text-blue-600 hover:underline">
                    { item.email }
                </a>
            ),
        },
        {
            id: 'phone',
            label: 'Phone',
            render: ( { item } ) => <span>{ item.phone || '—' }</span>,
        },
        {
            id: 'department',
            label: 'Department',
            render: ( { item } ) =>
                item.department ? (
                    <Badge variant="secondary">{ item.department }</Badge>
                ) : (
                    <span>—</span>
                ),
        },
    ];

    const actions = [
        {
            id: 'edit',
            label: 'Edit',
            icon: <Pencil size={ 16 } />,
            isPrimary: true,
            callback: ( [ item ] ) => {
                setEditingEmployee( item );
                setIsFormOpen( true );
            },
        },
        {
            id: 'delete',
            label: 'Delete',
            icon: <Trash2 size={ 16 } />,
            isDestructive: true,
            supportsBulk: true,
            callback: ( [ item ] ) => setDeletingEmployee( item ),
        },
    ];

    const handleFormSuccess = () => {
        setIsFormOpen( false );
        setEditingEmployee( null );
        fetchEmployees( { page: view.page, perPage: view.perPage, search: view.search } );
    };

    const handleDeleteConfirm = async () => {
        if ( ! deletingEmployee ) return;
        await deleteEmployee( deletingEmployee.id );
        setDeletingEmployee( null );
        fetchEmployees( { page: view.page, perPage: view.perPage, search: view.search } );
    };

    return (
        <div className="p-6">
            <DataViews
                namespace="employee-manager-list"
                data={ employees }
                fields={ fields }
                view={ view }
                onChangeView={ setView }
                actions={ actions }
                selection={ selection }
                onChangeSelection={ setSelection }
                isLoading={ isLoading }
                paginationInfo={ { totalItems: total, totalPages } }
                getItemId={ ( item ) => String( item.id ) }
                emptyTitle="No employees found"
                emptyDescription="Add your first employee to get started."
                tabs={ {
                    tabs: [
                        { label: 'All Employees', value: 'all' },
                        ...DEPARTMENTS.map( ( d ) => ( { label: d, value: d.toLowerCase() } ) ),
                    ],
                    initialTab: 'all',
                    onSelect: ( tab ) => {
                        if ( tab !== 'all' ) {
                            // Filter by department — re-fetch with department param if needed
                        }
                    },
                    headerSlot: [
                        <Button
                            key="settings"
                            variant="outline"
                            size="sm"
                            onClick={ onNavigateSettings }
                        >
                            <Settings size={ 16 } className="mr-2" />
                            Settings
                        </Button>,
                        <Button
                            key="add"
                            size="sm"
                            onClick={ () => {
                                setEditingEmployee( null );
                                setIsFormOpen( true );
                            } }
                        >
                            <Plus size={ 16 } className="mr-2" />
                            Add Employee
                        </Button>,
                    ],
                } }
            />

            { isFormOpen && (
                <EmployeeForm
                    employee={ editingEmployee }
                    onSuccess={ handleFormSuccess }
                    onCancel={ () => {
                        setIsFormOpen( false );
                        setEditingEmployee( null );
                    } }
                />
            ) }

            { deletingEmployee && (
                <AlertDialog
                    open={ !! deletingEmployee }
                    onOpenChange={ ( open ) => ! open && setDeletingEmployee( null ) }
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                            <AlertDialogDescription>
                                Are you sure you want to delete{' '}
                                <strong>{ deletingEmployee.name }</strong>? This action cannot be
                                undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={ handleDeleteConfirm }
                                className="bg-destructive text-destructive-foreground"
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            ) }
        </div>
    );
}
