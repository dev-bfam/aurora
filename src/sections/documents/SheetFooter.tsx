import type { Profile } from '../../lib/profile'

type Props = { profile: Profile; today: string; className: string; signatureClassName: string }

export function SheetFooter({ profile, today, className, signatureClassName }: Props) {
  return (
    <footer className={`flex items-end justify-between ${className}`}>
      <div>{profile.city ? `${profile.city}, ${today}` : today}</div>
      <div className={`border-t border-black pt-[4px] text-center ${signatureClassName}`}>
        {profile.name}
        {profile.name && <br />}
        {profile.crm}
      </div>
    </footer>
  )
}
