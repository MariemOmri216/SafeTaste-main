import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { useToast } from "@/hooks/use-toast";
import {
  AlertCircle,
  HeartPulse,
  Loader2,
  Save,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserRound,
} from "lucide-react";

export function ProfilePage() {
  const { user } = useAuth();
  const { data: profile, isLoading, isError } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const { toast } = useToast();
  const [allergies, setAllergies] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);
  const [medical, setMedical] = useState<string[]>([]);
  const [severity, setSeverity] = useState<string>("medium");

  useEffect(() => {
    if (profile) {
      setAllergies(profile.allergies || []);
      setDietary(profile.dietaryRestrictions || []);
      setMedical(profile.medicalConditions || []);
      setSeverity(profile.severityLevel || "medium");
    }
  }, [profile]);

  const handleSave = () => {
    updateProfileMutation.mutate({
      allergies,
      dietaryRestrictions: dietary,
      medicalConditions: medical,
      severityLevel: severity,
    }, {
      onSuccess: () => {
        toast({
          title: "Profile updated",
          description: "Your food profile has been saved.",
        });
      },
    });
  };

  const sectionsCompleted = [
    allergies.length > 0,
    dietary.length > 0,
    medical.length > 0,
    severity !== "medium",
  ].filter(Boolean).length;
  const profileProgress = Math.round((sectionsCompleted / 4) * 100);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading profile" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#174C3C] to-[#103D30] px-6 py-7 text-white shadow-[0_24px_70px_-38px_rgba(0,0,0,0.5)] sm:px-9 sm:py-9"
      >
        <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-0 opacity-35" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-72 w-72 rounded-full bg-[#65A982]/15 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#A9CDB3]/20 bg-[#174C3C] text-[#DCEBDD]">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A9CDB3]">A profile that’s yours</p>
              <h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                {user?.firstName ? `${user.firstName}’s food profile` : "Your food profile"}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
                Add the details that shape your choices. SafeTaste uses them to personalize recipe ideas and compare allergies with typical ingredient estimates.
              </p>
            </div>
          </div>
          <div className="flex min-w-[220px] items-center gap-4 rounded-2xl border border-[#A9CDB3]/15 bg-[#103D30]/55 p-4 backdrop-blur-xl">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="4" />
                <motion.circle
                  cx="24" cy="24" r="20" fill="none" stroke="#A9CDB3" strokeWidth="4" strokeLinecap="round"
                  strokeDasharray={126}
                  initial={{ strokeDashoffset: 126 }}
                  animate={{ strokeDashoffset: 126 - (126 * profileProgress) / 100 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </svg>
              <span className="absolute text-xs font-semibold">{profileProgress}%</span>
            </div>
            <div>
              <p className="text-sm font-semibold">Profile details</p>
              <p className="mt-1 text-xs text-white/55">{sectionsCompleted} of 4 areas added</p>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <Card className="p-5 sm:p-7">
              <div className="mb-5 flex items-start gap-4">
                <div className="rounded-2xl bg-danger/10 p-3.5 text-danger">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <Label className="text-lg font-semibold">Food allergies</Label>
                  <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                    Add ingredients that may trigger a reaction. For severe allergies, always confirm ingredients and preparation with the food provider.
                  </p>
                  <TagInput tags={allergies} setTags={setAllergies} placeholder="e.g. peanuts, shellfish, dairy…" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
          >
            <Card className="p-5 sm:p-7">
              <div className="mb-5 flex items-start gap-4">
                <div className="rounded-2xl bg-safe/10 p-3.5 text-safe">
                  <HeartPulse className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <Label className="text-lg font-semibold">Dietary preferences</Label>
                  <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                    Include the choices and requirements that help recipe ideas feel relevant to you.
                  </p>
                  <TagInput tags={dietary} setTags={setDietary} placeholder="e.g. vegan, halal, kosher…" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-5 sm:p-7">
              <div className="mb-5 flex items-start gap-4">
                <div className="rounded-2xl bg-secondary p-3.5 text-primary">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <Label className="text-lg font-semibold">Medical notes</Label>
                  <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                    Add conditions that affect what you eat, such as celiac disease or diabetes.
                  </p>
                  <TagInput tags={medical} setTags={setMedical} placeholder="e.g. celiac disease, IBS…" />
                  <div className="mt-6 border-t border-border/70 pt-5">
                    <Label className="mb-3 block text-sm font-semibold">Reaction severity level</Label>
                    <Select value={severity} onValueChange={setSeverity}>
                      <SelectTrigger className="h-12 w-full rounded-xl bg-[#174C3C] md:w-80">
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low (Mild discomfort)</SelectItem>
                        <SelectItem value="medium">Medium (Moderate reaction)</SelectItem>
                        <SelectItem value="high">High (Anaphylaxis risk)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      Severity helps contextualize alerts. It does not replace professional medical advice.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {isError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>Your profile couldn’t be loaded. Refresh the page before editing your saved information.</p>
            </div>
          )}
          {updateProfileMutation.isError && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{updateProfileMutation.error.message}</p>
            </div>
          )}
          <div className="flex justify-end pt-1">
            <Button
              size="lg"
              onClick={handleSave}
              disabled={isError || updateProfileMutation.isPending}
              className="h-12 w-full rounded-xl px-8 text-base font-semibold sm:w-auto"
            >
              {updateProfileMutation.isPending ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Saving changes…</>
              ) : (
                <><Save className="h-5 w-5" /> Save profile</>
              )}
            </Button>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card className="overflow-hidden p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></div>
              <div>
                <p className="text-sm font-semibold">Your current details</p>
                <p className="text-xs text-muted-foreground">Saved to your account</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {[
                { label: "Allergies", count: allergies.length, color: "bg-danger" },
                { label: "Preferences", count: dietary.length, color: "bg-primary" },
                { label: "Medical notes", count: medical.length, color: "bg-amber-500" },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-3">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground"><span className={`h-2 w-2 rounded-full ${color}`} />{label}</span>
                  <span className="font-display text-lg font-semibold">{count}</span>
                </div>
              ))}
            </div>
          </Card>
          <div className="rounded-2xl border border-primary/10 bg-primary/[0.04] p-5">
            <div className="mb-2 flex items-center gap-2 text-primary"><ShieldAlert className="h-4 w-4" /><p className="text-sm font-semibold">A helpful reminder</p></div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Food photos and typical ingredient estimates can miss hidden ingredients or cross-contact. Confirm details directly with the food provider.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
