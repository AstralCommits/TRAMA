import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function FormDialog({ open, onOpenChange, title, description, children, footer, className = "" }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`flex max-h-[92vh] w-full flex-col gap-0 overflow-hidden rounded-t-2xl rounded-b-none border-border bg-card p-0 sm:max-w-lg sm:rounded-2xl ${className}`}
      >
        <DialogHeader className="space-y-1 border-b border-border/70 px-5 py-4 text-left">
          <DialogTitle className="font-heading text-[18px] font-semibold text-foreground">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-[13px] leading-relaxed text-muted-foreground">{description}</DialogDescription>
          )}
        </DialogHeader>
        <div className="flex-1 overflow-y-auto px-5 py-4 scroll-slim">{children}</div>
        {footer && <div className="border-t border-border/70 bg-card px-5 py-3.5">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}