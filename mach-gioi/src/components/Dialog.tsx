import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ open, title, children, onClose, wide = false }: { open: boolean; title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (open && element && !element.open) element.showModal();
    if (!open && element?.open) element.close();
  }, [open]);
  return <dialog ref={ref} className={`dialog ${wide ? 'dialog-wide' : ''}`} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-label={title}>
    <div className="dialog-heading"><span className="eyebrow">MẠCH GIỚI</span><button className="icon-button" onClick={onClose} aria-label="Đóng"><X size={20} /></button></div>
    <h2>{title}</h2>{children}
  </dialog>;
}
