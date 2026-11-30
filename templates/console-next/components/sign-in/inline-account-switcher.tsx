"use client"

import { Check, ChevronDown, UserPlus } from "lucide-react"
import Link from "next/link"

import type { SwitchableAccount } from "@/components/console/console-sidebar"
import { UserAvatar } from "@/components/console/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Lightweight in-page account switcher for standalone flows (OIDC consent,
 * invites, verification) without a sidebar. Switches signed-in accounts via
 * `onSwitch(userId)` without signing out, or navigates/triggers adding another.
 */
export function InlineAccountSwitcher({
  currentUser,
  accounts,
  triggerLabel,
  triggerVariant = "ghost",
  triggerSize = "sm",
  triggerClassName,
  disabled = false,
  labels,
  onSwitch,
  addAccountHref,
  onAddAccount,
}: {
  currentUser: {
    id: string
    display_name?: string | null
    email?: string | null
    avatar?: string | null
  }
  accounts?: readonly SwitchableAccount[]
  triggerLabel: string
  triggerVariant?: "ghost" | "default" | "outline"
  triggerSize?: "sm" | "default" | "lg"
  triggerClassName?: string
  disabled?: boolean
  labels?: {
    accountsHeading?: string
    addAccount?: string
  }
  onSwitch: (userId: string) => void
  addAccountHref?: string
  onAddAccount?: () => void
}) {
  const list =
    accounts && accounts.length > 0 ? accounts : [{ user: currentUser, active: true }]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant={triggerVariant}
            size={triggerSize}
            className={triggerClassName}
            disabled={disabled}
          />
        }
      >
        <span>{triggerLabel}</span>
        <ChevronDown data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels?.accountsHeading ?? "Accounts"}</DropdownMenuLabel>
          {list.map((entry) => {
            const active = entry.active || entry.user.id === currentUser.id
            return (
              <DropdownMenuItem
                key={entry.user.id}
                disabled={disabled}
                className="rounded-2xl px-2.5 py-2"
                onClick={() => {
                  if (!active) onSwitch(entry.user.id)
                }}
              >
                <UserAvatar user={entry.user} className="size-7 text-xs" />
                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="truncate text-sm font-medium">
                    {entry.user.display_name || entry.user.email}
                  </span>
                  {entry.user.email && (
                    <span className="truncate text-xs text-muted-foreground">
                      {entry.user.email}
                    </span>
                  )}
                </div>
                {active && <Check className="ml-auto size-4 shrink-0 text-foreground" />}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
        {(addAccountHref || onAddAccount) && (
          <>
            <DropdownMenuSeparator />
            {addAccountHref ? (
              <DropdownMenuItem
                disabled={disabled}
                className="rounded-2xl px-2.5 py-2"
                render={<Link href={addAccountHref} />}
              >
                <UserPlus />
                <span>{labels?.addAccount ?? "Add account"}</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                disabled={disabled}
                className="rounded-2xl px-2.5 py-2"
                onClick={onAddAccount}
              >
                <UserPlus />
                <span>{labels?.addAccount ?? "Add account"}</span>
              </DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
