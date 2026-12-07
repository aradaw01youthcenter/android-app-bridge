import { Button } from "@/components/ui/button";
import { useState } from "react";
import { usePrep } from "./context";
import { PREMIUM_PRICE_ETB } from "./logic";
import type { Language, Theme } from "./types";
import { Card, Choice, Sheet, inputClass } from "./ui";

const THEMES: Theme[] = ["light", "sepia", "dark"];

export function ProfileTab() {
  const { state, update, openPremium, openWizard, signOut, email } = usePrep();
  const [editing, setEditing] = useState(false);
  const [contacting, setContacting] = useState(false);
  const { user, prefs } = state;
  const displayName = user.name || email || "Civil Servant";
  const setPrefs = (change: Partial<typeof prefs>) =>
    update((s) => ({ ...s, prefs: { ...s.prefs, ...change } }));

  return (
    <div className="space-y-3">
      <Card className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold">{displayName}</div>
            {user.nameAm && (
              <div className="truncate text-[11px] text-muted-foreground">{user.nameAm}</div>
            )}
            <div className="truncate text-[11px] text-muted-foreground">{email}</div>
            <div className="mt-0.5 text-[10px] font-bold text-emphasis">
              Google • {user.isPremium ? "Premium Active" : "Standard Access"}
            </div>
          </div>
        </div>
        <Button variant="plain" size="plain"
          type="button"
          onClick={() => setEditing(true)}
          className="rounded-xl bg-muted px-3 py-1.5 text-xs font-bold"
        >
          Edit
        </Button>
      </Card>

      <Card className="space-y-3 p-3.5">
        <div className="text-xs font-extrabold">App &amp; Reader Settings / ቅንብሮች</div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs">
          <div className="min-w-0">
            <div className="font-bold">Section Quiz Gate (&gt;70%)</div>
            <div className="text-[11px] text-muted-foreground">
              Require 4-Q quiz pass between units
            </div>
          </div>
          <Button variant="plain" size="plain"
            type="button"
            aria-label="Section Quiz Gate"
            aria-pressed={prefs.quizGateEnabled}
            onClick={() => setPrefs({ quizGateEnabled: !prefs.quizGateEnabled })}
            className={
              prefs.quizGateEnabled
                ? "rounded-xl bg-success px-3 py-1.5 font-extrabold text-success-foreground"
                : "rounded-xl bg-muted px-3 py-1.5 font-extrabold"
            }
          >
            {prefs.quizGateEnabled ? "ON" : "OFF"}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <label htmlFor="profile-language" className="font-bold">
            Language / ቋንቋ
          </label>
          <select
            id="profile-language"
            value={prefs.language}
            onChange={(e) => setPrefs({ language: e.target.value as Language })}
            className="rounded-xl bg-muted px-2.5 py-1.5 font-bold"
          >
            <option value="bilingual">Bilingual (EN + AM)</option>
            <option value="am">አማርኛ (Amharic)</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold">Theme / ገጽታ</span>
          <div className="flex gap-1">
            {THEMES.map((th) => (
              <Choice
                key={th}
                active={prefs.theme === th}
                onClick={() => setPrefs({ theme: th })}
                className="rounded-lg px-2.5 py-1 capitalize"
              >
                {th}
              </Choice>
            ))}
          </div>
        </div>

        {!user.isPremium && (
          <Button variant="plain" size="plain"
            type="button"
            onClick={() => openPremium(100)}
            className="w-full rounded-xl bg-gold py-2.5 text-xs font-extrabold text-gold-foreground"
          >
            ★ Upgrade via Chapa / Telebirr ({PREMIUM_PRICE_ETB} ETB)
          </Button>
        )}
      </Card>

      <Card className="space-y-2 p-3.5 text-xs">
        <div className="font-extrabold">About &amp; Support / ስለ መተግበሪያው እና ድጋፍ</div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Prepared for civil service exam readiness aligned with the FDRE Civil Service Behavioral
          Competency Framework (Meskerem 2017). Independent study aid; not an official government
          portal.
        </p>
        <div className="flex gap-2 pt-1">
          <Button variant="plain" size="plain"
            type="button"
            onClick={() => setContacting(true)}
            className="flex-1 rounded-xl bg-primary py-2 font-bold text-primary-foreground"
          >
            ✉️ Contact Us / ያግኙን
          </Button>
          <Button variant="plain" size="plain"
            type="button"
            onClick={openWizard}
            className="flex-1 rounded-xl bg-muted py-2 font-bold"
          >
            Study Setup
          </Button>
        </div>
      </Card>

      <Button variant="plain" size="plain"
        type="button"
        onClick={signOut}
        className="w-full rounded-xl border border-border bg-card py-2.5 text-xs font-bold text-danger"
      >
        Sign out / ውጣ
      </Button>

      {editing && <EditProfileSheet onClose={() => setEditing(false)} />}
      {contacting && <ContactSheet onClose={() => setContacting(false)} />}
    </div>
  );
}

function EditProfileSheet({ onClose }: { onClose: () => void }) {
  const { state, update, toast } = usePrep();
  const [name, setName] = useState(state.user.name);
  const [nameAm, setNameAm] = useState(state.user.nameAm);

  return (
    <Sheet label="Edit profile" onClose={onClose}>
      <h3 className="mb-3 text-base font-extrabold">Edit Profile / መገለጫ አስተካክል</h3>
      <label htmlFor="prof-name" className="mb-1 block text-xs font-bold">
        Full Name (English)
      </label>
      <input
        id="prof-name"
        type="text"
        value={name}
        maxLength={80}
        onChange={(e) => setName(e.target.value)}
        className={`${inputClass} mb-2.5`}
      />
      <label htmlFor="prof-name-am" className="mb-1 block text-xs font-bold">
        ስም (አማርኛ)
      </label>
      <input
        id="prof-name-am"
        type="text"
        value={nameAm}
        maxLength={80}
        onChange={(e) => setNameAm(e.target.value)}
        className={`${inputClass} mb-3`}
      />
      <div className="flex gap-2">
        <Button variant="plain" size="plain"
          type="button"
          onClick={onClose}
          className="flex-1 rounded-xl bg-muted py-2.5 text-xs font-bold"
        >
          Cancel
        </Button>
        <Button variant="plain" size="plain"
          type="button"
          onClick={() => {
            update((s) => ({
              ...s,
              user: { ...s.user, name: name.trim() || s.user.name, nameAm: nameAm.trim() },
            }));
            onClose();
            toast("Profile updated");
          }}
          className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
        >
          Save
        </Button>
      </div>
    </Sheet>
  );
}

function ContactSheet({ onClose }: { onClose: () => void }) {
  const { update, toast } = usePrep();
  const [message, setMessage] = useState("");

  return (
    <Sheet label="Contact support" onClose={onClose}>
      <h3 className="mb-1 text-base font-extrabold">Contact Support / ድጋፍ ያግኙ</h3>
      <p className="mb-3 text-[11px] text-muted-foreground">
        Send feedback on questions, Amharic/English text, or exam features.
      </p>
      <textarea
        rows={3}
        value={message}
        maxLength={1000}
        onChange={(e) => setMessage(e.target.value)}
        aria-label="Your message"
        placeholder="Your message..."
        className={`${inputClass} mb-3`}
      />
      <div className="flex gap-2">
        <Button variant="plain" size="plain"
          type="button"
          onClick={onClose}
          className="flex-1 rounded-xl bg-muted py-2.5 text-xs font-bold"
        >
          Close
        </Button>
        <Button variant="plain" size="plain"
          type="button"
          onClick={() => {
            const text = message.trim();
            if (!text) {
              toast("Please write a message first.");
              return;
            }
            update((s) => ({
              ...s,
              supportMessages: [
                ...s.supportMessages,
                { msg: text, at: new Date().toISOString() },
              ].slice(-50),
            }));
            onClose();
            toast("Message saved with your account.");
          }}
          className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
        >
          Send Message
        </Button>
      </div>
    </Sheet>
  );
}
