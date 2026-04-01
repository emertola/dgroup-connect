"use client"

import { Phone, Mail, MapPin, Clock, Users } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import type { SmallGroup } from "@/lib/supabase/types"
import { cn } from "@/lib/utils"

interface GroupDetailDrawerProps {
  group: SmallGroup | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Drawer component that displays detailed information about a small group
 */
export function GroupDetailDrawer({
  group,
  open,
  onOpenChange,
}: GroupDetailDrawerProps) {
  if (!group) return null

  // Format category for display
  const categoryDisplay = group.category.charAt(0).toUpperCase() + group.category.slice(1)

  // Generate Google Maps directions URL
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${group.latitude},${group.longitude}`

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
        <SheetHeader className="text-left">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <SheetTitle className="text-2xl">{group.name}</SheetTitle>
              <SheetDescription className="mt-1">
                <span className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  getCategoryColor(group.category)
                )}>
                  {categoryDisplay}
                </span>
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Schedule */}
          <div className="flex gap-3">
            <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">Schedule</p>
              <p className="text-sm text-muted-foreground">{group.schedule}</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex gap-3">
            <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium">Meeting Location</p>
              <p className="text-sm text-muted-foreground">{group.address}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => window.open(directionsUrl, '_blank')}
              >
                <MapPin className="h-4 w-4 mr-2" />
                Get Directions
              </Button>
            </div>
          </div>

          {/* Leader */}
          <div className="flex gap-3">
            <Users className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium">Group Leader</p>
              <p className="text-sm text-muted-foreground">{group.leader_name}</p>
              
              {/* Contact options */}
              <div className="mt-3 flex flex-col gap-2">
                {group.leader_phone && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => window.open(`tel:${group.leader_phone}`, '_self')}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    {group.leader_phone}
                  </Button>
                )}
                {group.leader_email && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => window.open(`mailto:${group.leader_email}`, '_self')}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    {group.leader_email}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {group.description && (
            <div className="border-t pt-6">
              <p className="text-sm font-medium mb-2">About this group</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {group.description}
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

/**
 * Get Tailwind classes for category badge colors
 */
function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    youth: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    men: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
    women: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300",
    couples: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    seniors: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
    mixed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    other: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  }
  return colors[category] || colors.other
}
