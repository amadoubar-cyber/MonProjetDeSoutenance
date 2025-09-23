import { useState, useCallback } from 'react';

const useConfirm = () => {
  const [confirmDialog, setConfirmDialog] = useState({
    isVisible: false,
    title: '',
    message: '',
    onConfirm: null,
    onCancel: null,
    confirmText: 'Confirmer',
    cancelText: 'Annuler',
    type: 'warning'
  });

  const showConfirm = useCallback(({
    title = 'Confirmation',
    message,
    onConfirm,
    confirmText = 'Confirmer',
    cancelText = 'Annuler',
    type = 'warning'
  }) => {
    return new Promise((resolve) => {
      setConfirmDialog({
        isVisible: true,
        title,
        message,
        confirmText,
        cancelText,
        type,
        onConfirm: () => {
          setConfirmDialog(prev => ({ ...prev, isVisible: false }));
          onConfirm && onConfirm();
          resolve(true);
        },
        onCancel: () => {
          setConfirmDialog(prev => ({ ...prev, isVisible: false }));
          resolve(false);
        }
      });
    });
  }, []);

  const hideConfirm = useCallback(() => {
    setConfirmDialog(prev => ({ ...prev, isVisible: false }));
  }, []);

  return {
    confirmDialog,
    showConfirm,
    hideConfirm
  };
};

export default useConfirm;
