import Image from "next/image";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

const HERO_IMAGE =
  "https://images.pexels.com/photos/32423814/pexels-photo-32423814.jpeg?auto=compress&cs=tinysrgb&w=1600";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative hidden min-h-screen overflow-hidden bg-slate-900 lg:block">
        <Image
          src={HERO_IMAGE}
          alt="Mountain landscape in Lesotho"
          fill
          priority
          className="object-cover object-center"
          sizes="(min-width: 1024px) 55vw, 100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-slate-900/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/20 to-transparent" />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-sm font-bold text-slate-900 shadow-sm">
              M
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">{dict["app.name"]}</span>
          </div>

          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Made for Basotho businesses</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.15] tracking-tight text-white xl:text-5xl">
              Professional quotations,
              <span className="block text-white/85">built for the way you work.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/75">
              Create clear quotes in Maloti, send them on WhatsApp, and keep your business looking sharp.
            </p>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
              <span className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-emerald-300" />
                Maloti (M)
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-emerald-300" />
                WhatsApp sharing
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-emerald-300" />
                PDF quotations
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-emerald-300" />
                English & Sesotho
              </span>
            </div>
          </div>

          <p className="text-xs text-white/55">Lesotho landscape. Built for local work, from Hlotse to Maseru.</p>
        </div>
      </div>

      <div className="flex min-h-screen flex-col bg-[#fbfcfd]">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12 lg:py-8">
          <div className="flex items-center gap-3 lg:invisible">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">
              M
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">{dict["app.name"]}</span>
          </div>
          <p className="hidden text-xs text-slate-400 sm:block">Secure workspace</p>
        </div>

        <div className="flex flex-1 items-center px-5 py-6 sm:px-8 lg:px-12 lg:py-10">
          <div className="w-full max-w-[440px]">
            {children}
            <p className="mt-8 text-[11px] leading-relaxed text-slate-400">
              By continuing, you confirm you are authorised to use this workspace and agree to Meralo&apos;s
              Terms and Privacy Policy. Essential cookies are used to keep your session secure.
            </p>
          </div>
        </div>

        <div className="px-5 py-5 text-[11px] text-slate-400 sm:px-8 lg:px-12">
          <span className="lg:hidden">Made for Basotho businesses.</span>
        </div>
      </div>
    </div>
  );
}
