import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  variant?: "default" | "destructive" | "outline" | "ghost" | "cyber" | "cyber-red"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const variants = {
      default: "bg-cyber-border text-white hover:bg-cyber-border-highlight",
      destructive: "bg-cyber-red/20 text-cyber-red border border-cyber-red hover:bg-cyber-red hover:text-white",
      outline: "border border-cyber-border bg-transparent hover:bg-cyber-border hover:text-white",
      ghost: "hover:bg-cyber-border hover:text-white",
      cyber: "border border-cyber-green text-cyber-green bg-cyber-green/10 hover:bg-cyber-green hover:text-black hover:shadow-[0_0_15px_rgba(0,255,102,0.5)] transition-all duration-300",
      "cyber-red": "border border-cyber-red text-cyber-red bg-cyber-red/10 hover:bg-cyber-red hover:text-white hover:shadow-[0_0_15px_rgba(255,0,60,0.5)] transition-all duration-300",
    }
    
    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-11 rounded-md px-8",
      icon: "h-10 w-10",
    }

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded font-sans font-semibold text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyber-green disabled:pointer-events-none disabled:opacity-50 uppercase tracking-wider",
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
