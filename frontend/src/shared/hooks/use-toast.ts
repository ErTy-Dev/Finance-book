import { toast } from 'sonner';

export const useToast = () => {
  return {
    success: (message: string, description?: string) => {
      toast.success(message, {
        description,
        duration: 4000,
      });
    },
    
    error: (message: string, description?: string) => {
      toast.error(message, {
        description,
        duration: 6000,
      });
    },
    
    info: (message: string, description?: string) => {
      toast.info(message, {
        description,
        duration: 4000,
      });
    },
    
    warning: (message: string, description?: string) => {
      toast.warning(message, {
        description,
        duration: 5000,
      });
    },
    
    loading: (message: string, description?: string) => {
      return toast.loading(message, {
        description,
      });
    },
    
    dismiss: (toastId?: string | number) => {
      toast.dismiss(toastId);
    },
    
    promise: <T>(
      promise: Promise<T>,
      {
        loading,
        success,
        error,
      }: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((error: unknown) => string);
      }
    ) => {
      return toast.promise(promise, {
        loading,
        success,
        error,
      });
    },
  };
};
