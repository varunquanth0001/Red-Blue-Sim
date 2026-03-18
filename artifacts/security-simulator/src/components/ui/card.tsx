import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-none panel-border text-cyber-text relative overflow-hidden group",
        className
      )}
      {...props}
    >
      {/* Decorative corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyber-border-highlight group-hover:border-cyber-blue transition-colors"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyber-border-highlight group-hover:border-cyber-blue transition-colors"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyber-border-highlight group-hover:border-cyber-blue transition-colors"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyber-border-highlight group-hover:border-cyber-blue transition-colors"></div>
      {props.children}
    </div>
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-4 border-b border-cyber-border bg-cyber-panel/50", className)}
      {...props}
    />
  )
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("font-semibold leading-none tracking-widest uppercase text-cyber-blue", className)}
      {...props}
    />
  )
)
CardTitle.displayName = "CardTitle"

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-4", className)} {...props} />
  )
)
CardContent.displayName = "CardContent"

export { Card, CardHeader, CardTitle, CardContent }
