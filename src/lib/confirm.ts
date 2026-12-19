/* SweetAlert2 wrappers (dynamically imported so they only load in the browser). */

export interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  icon?: "warning" | "question" | "info" | "success" | "error";
}

export async function confirmAction(options: ConfirmOptions): Promise<boolean> {
  const Swal = (await import("sweetalert2")).default;
  const result = await Swal.fire({
    title: options.title,
    text: options.text,
    icon: options.icon ?? (options.danger ? "warning" : "question"),
    showCancelButton: true,
    confirmButtonText: options.confirmText ?? "Confirm",
    cancelButtonText: options.cancelText ?? "Cancel",
    confirmButtonColor: options.danger ? "#dc2626" : "#ff4d24",
    cancelButtonColor: "#141416",
    reverseButtons: true,
    focusCancel: Boolean(options.danger),
    customClass: {
      popup: "pm-swal-popup",
      title: "pm-swal-title",
      confirmButton: "pm-swal-confirm",
      cancelButton: "pm-swal-cancel",
    },
  });
  return result.isConfirmed === true;
}

export interface PromptOptions {
  title: string;
  text?: string;
  inputLabel?: string;
  placeholder?: string;
  confirmText?: string;
  initialValue?: string;
  minLength?: number;
  danger?: boolean;
}

export async function promptText(options: PromptOptions): Promise<string | null> {
  const Swal = (await import("sweetalert2")).default;
  const min = options.minLength ?? 3;
  const result = await Swal.fire({
    title: options.title,
    text: options.text,
    input: "textarea",
    inputLabel: options.inputLabel,
    inputPlaceholder: options.placeholder,
    inputValue: options.initialValue ?? "",
    showCancelButton: true,
    confirmButtonText: options.confirmText ?? "Submit",
    cancelButtonText: "Cancel",
    confirmButtonColor: options.danger ? "#dc2626" : "#ff4d24",
    cancelButtonColor: "#141416",
    reverseButtons: true,
    inputValidator: (value) => {
      if (!value || value.trim().length < min) {
        return `Please write at least ${min} characters.`;
      }
      return undefined;
    },
    customClass: {
      popup: "pm-swal-popup",
      title: "pm-swal-title",
      confirmButton: "pm-swal-confirm",
      cancelButton: "pm-swal-cancel",
    },
  });
  if (result.isConfirmed && typeof result.value === "string") return result.value.trim();
  return null;
}
