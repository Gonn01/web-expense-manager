import Icon from '@/components/Icon';

export default function FieldError({ message }) {
    return (
        <p role="alert" className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
            <Icon name="error" className="text-base" />
            {message}
        </p>
    );
}
