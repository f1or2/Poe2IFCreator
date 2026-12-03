import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import './DialogOverlay.css'

export interface AppDialogState {
  type: 'alert' | 'confirm'
  title?: string
  message: string
  confirmLabel?: string
  saveAndExitLabel?: string
  cancelLabel?: string
  isDanger?: boolean
  onConfirm?: () => void
  onSaveAndExit?: () => void | Promise<void>
  onCancel?: () => void
}

interface DialogOverlayProps {
  dialog: AppDialogState | null
  onClose: () => void
}

export const DialogOverlay: React.FC<DialogOverlayProps> = ({ dialog, onClose }) => {
  const { t } = useTranslation()

  useEffect(() => {
    if (!dialog) return

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        dialog.onCancel?.()
        onClose()
      } else if (e.key === 'Enter' && !dialog.onSaveAndExit) {
        e.preventDefault()
        dialog.onConfirm?.()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dialog, onClose])

  if (!dialog) return null

  const handleConfirm = (): void => {
    dialog.onConfirm?.()
    onClose()
  }

  const handleSaveAndExit = (): void => {
    const action = dialog.onSaveAndExit
    onClose()
    if (action) {
      void action()
    }
  }

  const handleCancel = (): void => {
    dialog.onCancel?.()
    onClose()
  }

  return (
    <div className="app-dialog-backdrop" onClick={handleCancel}>
      <div className="app-dialog-card" onClick={(e) => e.stopPropagation()}>
        {dialog.title && <h3 className="app-dialog-title">{dialog.title}</h3>}
        <p className="app-dialog-message">{dialog.message}</p>

        <div className="app-dialog-actions">
          {dialog.type === 'confirm' && (
            <button type="button" onClick={handleCancel} className="app-dialog-btn">
              {dialog.cancelLabel || t('welcome.cancelBtn')}
            </button>
          )}

          {dialog.type === 'confirm' && dialog.onSaveAndExit && (
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="app-dialog-btn app-dialog-btn-primary"
            >
              {dialog.saveAndExitLabel || t('app.saveAndExit')}
            </button>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            className={`app-dialog-btn ${dialog.isDanger ? 'app-dialog-btn-danger' : 'app-dialog-btn-primary'}`}
          >
            {dialog.confirmLabel || t('settings.okBtn')}
          </button>
        </div>
      </div>
    </div>
  )
}
