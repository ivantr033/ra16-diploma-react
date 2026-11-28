interface ErrorAlertProps {
    message: string;
    onRetry?: () => void;
}

export function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
    return (
        <div className="alert alert-danger text-center my-3" role="alert">
            <p className="mb-2">{message}</p>
            {onRetry && (
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={onRetry}>
                    Повторить запрос
                </button>
            )}
        </div>
    );
}
