import { Button } from "@/components/ui/button";
import { Globe, Info, Mail, Phone, User } from "lucide-react";
import type { ComponentType } from "react";
import { useState } from "react";
import { CONTACT } from "./contact";
import { usePrep } from "./context";
import { Bi, Card, Sheet, inputClass } from "./ui";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

function ContactRow({
  icon: IconComponent,
  label,
  value,
  href,
}: {
  icon: Icon;
  label: string;
  value: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <IconComponent className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold text-muted-foreground uppercase">{label}</span>
        <span className="block text-xs font-bold break-words">{value}</span>
      </span>
    </>
  );
  const rowClass = "flex items-center gap-3 rounded-2xl border border-border bg-muted p-2.5";
  return href ? (
    <a
      href={href}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${rowClass} transition hover:border-primary`}
    >
      {body}
    </a>
  ) : (
    <div className={rowClass}>{body}</div>
  );
}

export function AboutSheet({ onClose }: { onClose: () => void }) {
  const { lang } = usePrep();
  return (
    <Sheet label="About us" onClose={onClose}>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Info className="size-5" aria-hidden />
          </span>
          <h3 className="text-base font-extrabold">
            <Bi lang={lang} en="About Us" am="ስለ እኛ" />
          </h3>
        </div>
        <Card className="space-y-2 p-3 text-xs leading-relaxed">
          <p>
            <Bi
              lang={lang}
              en="EthioCivil Prep helps you study and practise for the Ethiopian civil service behavioral competency exam, in Amharic and English. It includes study units, a quiz for every unit, practice and timed exams, notes and saved items."
              am="ኢትዮሲቪል ፕሪፕ ለኢትዮጵያ የሲቪል ሰርቪስ የባህርያዊ ብቃት ፈተና በአማርኛና በእንግሊዝኛ እንዲዘጋጁና እንዲለማመዱ ይረዳዎታል። የጥናት ክፍሎችን፣ ለእያንዳንዱ ክፍል የሚሆን ጥያቄዎችን፣ የልምምድና የጊዜ ገደብ ያላቸው ፈተናዎችን፣ ማስታወሻዎችንና የተቀመጡ ነገሮችን ያካትታል።"
            />
          </p>
          <p className="text-[11px] text-muted-foreground">
            <Bi
              lang={lang}
              en="Aligned with the FDRE Civil Service Behavioral Competency Framework (Meskerem 2017). An independent study aid; not an official government portal."
              am="ከኢ.ፌ.ዲ.ሪ የሲቪል ሰርቪስ የባህርያዊ ብቃት ማዕቀፍ (መስከረም 2017) ጋር የተጣጣመ። ራሱን የቻለ የማጥኛ መሣሪያ ነው፤ ይፋዊ የመንግስት ፖርታል አይደለም።"
            />
          </p>
        </Card>
        <Button
          variant="plain"
          size="plain"
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-muted py-2.5 text-xs font-bold"
        >
          Close
        </Button>
      </div>
    </Sheet>
  );
}

export function ContactSheet({ onClose }: { onClose: () => void }) {
  const { lang } = usePrep();
  const [message, setMessage] = useState("");
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent("EthioCivil Prep")}&body=${encodeURIComponent(message)}`;

  return (
    <Sheet label="Contact us" onClose={onClose}>
      <div className="space-y-3">
        <h3 className="text-base font-extrabold">
          <Bi lang={lang} en="Contact Us" am="ያግኙን" />
        </h3>
        <div className="space-y-2">
          <ContactRow icon={User} label="Name" value={CONTACT.name} />
          <ContactRow icon={Mail} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
          <ContactRow icon={Phone} label="Phone" value={CONTACT.phone} href={`tel:${CONTACT.phone}`} />
          <ContactRow icon={Globe} label="Website" value={CONTACT.website} href={CONTACT.website} />
        </div>
        <div>
          <label htmlFor="contact-message" className="mb-1 block text-xs font-bold">
            Message (optional)
          </label>
          <textarea
            id="contact-message"
            rows={3}
            value={message}
            maxLength={1000}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write about a question, Amharic/English text, or a problem…"
            className={inputClass}
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="plain"
            size="plain"
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-muted py-2.5 text-xs font-bold"
          >
            Close
          </Button>
          <a
            href={mailto}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground"
          >
            <Mail className="size-4" aria-hidden /> Send by email
          </a>
        </div>
      </div>
    </Sheet>
  );
}
