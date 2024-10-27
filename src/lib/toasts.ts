// toast.ts
import { toasts } from "svelte-toasts";

export function showSuccessToast(message: string, title = "Success") {
    toasts.add({
        title,
        description: message,
        type: "success",
        duration: 3000,
        theme: "light"
    });
}

export function showErrorToast(message: string, title = "Error") {
    toasts.add({
        title,
        description: message,
        type: "error",
        duration: 3000,
        theme: "light"
    });
}

export function showInfoToast(message: string, title = "Info") {
    toasts.add({
        title,
        description: message,
        type: "info",
        duration: 3000,
        theme: "light"
    });
}

export function showWarningToast(message: string, title = "Warning") {
    toasts.add({
        title,
        description: message,
        type: "warning",
        duration: 3000,
        theme: "light"
    });
}
