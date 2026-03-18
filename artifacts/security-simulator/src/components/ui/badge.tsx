import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "border-transparent bg-cyber-border text-cyber-text hover:bg-cyber-border/80",
    secondary: "border-transparent bg-cyber-blue/20 text-cyber-blue hover:bg-cyber-blue/30",
    destructive: "border-transparent bg-cyber-red/20 text-cyber-red hover:bg-cyber-red/30",
    outline: "text-cyber-text border-cyber-border",
    success: "border-transparent bg-cyber-green/20 text-cyber-green hover:bg-cyber-green/30",
    warning: "border-transparent bg-cyber-yellow/20 text-cyber-yellow hover:bg-cyber-yellow/30",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyber-green focus:ring-offset-2 uppercase tracking-wider font-mono",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
