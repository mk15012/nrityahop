import Swal from "sweetalert2";

// Nritya Hop themed SweetAlert configuration
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: "#1a1a2e",
  color: "#ffffff",
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

// Theme configuration for modals
const themeConfig = {
  background: "#1a1a2e",
  color: "#ffffff",
  confirmButtonColor: "#d4a574",
  cancelButtonColor: "#6b7280",
  iconColor: "#d4a574",
};

// Success toast notification
export const showSuccessToast = (message: string) => {
  return Toast.fire({
    icon: "success",
    title: message,
    iconColor: "#10b981",
  });
};

// Error toast notification
export const showErrorToast = (message: string) => {
  return Toast.fire({
    icon: "error",
    title: message,
    iconColor: "#ef4444",
  });
};

// Info toast notification
export const showInfoToast = (message: string) => {
  return Toast.fire({
    icon: "info",
    title: message,
    iconColor: "#3b82f6",
  });
};

// Warning toast notification
export const showWarningToast = (message: string) => {
  return Toast.fire({
    icon: "warning",
    title: message,
    iconColor: "#f59e0b",
  });
};

// Success modal (centered)
export const showSuccess = (title: string, text?: string) => {
  return Swal.fire({
    icon: "success",
    title,
    text,
    ...themeConfig,
    iconColor: "#10b981",
  });
};

// Error modal
export const showError = (title: string, text?: string) => {
  return Swal.fire({
    icon: "error",
    title,
    text,
    ...themeConfig,
    iconColor: "#ef4444",
  });
};

// Info modal
export const showInfo = (title: string, text?: string) => {
  return Swal.fire({
    icon: "info",
    title,
    text,
    ...themeConfig,
    iconColor: "#3b82f6",
  });
};

// Warning modal
export const showWarning = (title: string, text?: string) => {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    ...themeConfig,
    iconColor: "#f59e0b",
  });
};

// Confirmation dialog
export const showConfirm = async (
  title: string,
  text: string,
  confirmText: string = "Yes",
  cancelText: string = "Cancel"
): Promise<boolean> => {
  const result = await Swal.fire({
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    ...themeConfig,
    iconColor: "#d4a574",
    reverseButtons: true,
  });
  return result.isConfirmed;
};

// Delete confirmation
export const showDeleteConfirm = async (
  itemName: string = "this item"
): Promise<boolean> => {
  const result = await Swal.fire({
    icon: "warning",
    title: "Are you sure?",
    text: `You are about to delete ${itemName}. This action cannot be undone.`,
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    ...themeConfig,
    confirmButtonColor: "#ef4444",
    iconColor: "#ef4444",
    reverseButtons: true,
  });
  return result.isConfirmed;
};

// Loading modal
export const showLoading = (title: string = "Please wait...") => {
  Swal.fire({
    title,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    ...themeConfig,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

// Close loading modal
export const closeLoading = () => {
  Swal.close();
};

// Input prompt
export const showPrompt = async (
  title: string,
  inputPlaceholder: string = "",
  inputValue: string = ""
): Promise<string | null> => {
  const result = await Swal.fire({
    title,
    input: "text",
    inputPlaceholder,
    inputValue,
    showCancelButton: true,
    ...themeConfig,
    inputAttributes: {
      style: "background: #16162a; border: 1px solid #d4a574; color: white; padding: 10px;",
    },
  });
  return result.isConfirmed ? result.value : null;
};

// Custom styled alert for Nritya Hop
export const showNrityaAlert = (
  title: string,
  html: string,
  icon: "success" | "error" | "warning" | "info" | "question" = "info"
) => {
  return Swal.fire({
    title,
    html,
    icon,
    ...themeConfig,
    customClass: {
      popup: "nritya-popup",
      title: "nritya-title",
      htmlContainer: "nritya-content",
    },
  });
};

export default Swal;


