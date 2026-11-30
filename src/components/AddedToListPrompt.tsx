import { useEffect, useId } from 'react'

type AddedToListPromptProps = {
  open: boolean
  title: string
  listLabel: string
  onContinue: () => void
}

export function AddedToListPrompt({
  open,
  title,
  listLabel,
  onContinue,
}: AddedToListPromptProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' || event.key === 'Enter') onContinue()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onContinue])

  if (!open) return null

  return (
    <div className="email-prompt-backdrop" role="presentation">
      <div
        className="panel email-prompt"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="panel-title">
          Added
        </h2>
        <p className="landing-copy">
          <strong>{title}</strong> has been added to <strong>{listLabel}</strong>.
        </p>
        <div className="email-prompt-actions">
          <button type="button" className="landing-primary" onClick={onContinue} autoFocus>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
