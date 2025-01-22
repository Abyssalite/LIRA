// toast.ts
import { toast } from "@zerodevx/svelte-toast";

// Function to show success toast
export const showSuccessToast = (m: string) =>
    toast.push("<strong>&ensp; Success</strong><br>" + m, {
        theme: {
            "--toastBackground": "rgba(22, 163, 74, 1)",
            "--toastColor": "white",
            "--toastBarBackground": "rgba(42, 183, 94, 1)",
            "--toastBoxShadow": "-0.3em 0 0 0 rgba(42, 183, 94, 1)"
        },
        duration: 3000,
        pausable: true
    });

// Function to show error toast
export const showErrorToast = (m: string) =>
    toast.push("<strong>&ensp; Error</strong><br>" + m, {
        theme: {
            "--toastBackground": "rgba(225, 29, 72, 1)",
            "--toastColor": "white",
            "--toastBarBackground": "rgba(245, 49, 92, 1)",
            "--toastBoxShadow": "-0.3em 0 0 0 rgba(245, 49, 92, 1)"
        },
        duration: 3000,
        pausable: true
    });

// Function to show info toast
export const showInfoToast = (m: string) =>
    toast.push("<strong>&ensp; Info</strong><br>" + m, {
        theme: {
            "--toastBackground": "rgba(2, 132, 199, 1)",
            "--toastColor": "white",
            "--toastBarBackground": "rgba(22, 152, 219, 1)",
            "--toastBoxShadow": "-0.3em 0 0 0 rgba(22, 152, 219, 1)"
        },
        duration: 3000,
        pausable: true
    });

// Function to show warning toast
export const showWarningToast = (m: string) =>
    toast.push("<strong>&ensp; Warning</strong><br>" + m, {
        theme: {
            "--toastBackground": "rgba(202, 138, 4, 1)",
            "--toastColor": "white",
            "--toastBarBackground": "rgba(222, 158, 24, 1)",
            "--toastBoxShadow": "-0.3em 0 0 0 rgba(222, 158, 24, 1)"
        },
        duration: 3000,
        pausable: true
    });

export const showProgressToast = (m: string) => {
    const id = toast.push("Loading " + m + ", please wait...", {
        theme: {
            "--toastBackground": "rgba(2, 132, 199, 1)",
            "--toastColor": "white",
            "--toastBarBackground": "rgba(42, 183, 94, 1)",
            "--toastBoxShadow": "-0.3em 0 0 0 rgba(22, 152, 219, 1)"
        },
        duration: 300, // Each progress change takes 300ms
        initial: 0,
        next: 0,
        dismissable: false
    });
    return id;
};

export const setProgressToast = (id: number, percent: number) => {
    toast.set(id, { next: percent });
};

export const removeToast = (id: number) => {
    toast.pop(id);
};

    export { toast };
