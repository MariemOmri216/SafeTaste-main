import React, { useEffect, useState } from "react";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Loader2, Save, UserRound, ShieldAlert, HeartPulse, Stethoscope } from "lucide-react";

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
          title: "Profile Updated",
          description: "Your safety profile has been saved successfully.",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading profile" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <UserRound className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">PERSONAL SAFETY SETTINGS</p>
            <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{user?.firstName ? `${user.firstName}'s profile` : "Your food profile"}</h1>
          </div>
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          Keep your allergies and dietary needs up to date. SafeTaste compares these details with available recipe-based ingredient estimates and recipe ideas.
        </p>
      </div>

      <div className="space-y-6">
        <Card className="rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex items-start gap-4">
            <div className="rounded-xl bg-danger/10 p-3 text-danger">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <Label className="text-lg font-semibold">Food allergies</Label>
              <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                Add ingredients that may trigger an allergic reaction. For severe allergies, always confirm ingredients and preparation with the food provider.
              </p>
              <TagInput
                tags={allergies}
                setTags={setAllergies}
                placeholder="e.g. peanuts, shellfish, dairy…"
              />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex items-start gap-4">
            <div className="rounded-xl bg-safe/10 p-3 text-safe">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <Label className="text-lg font-semibold">Dietary restrictions</Label>
              <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                Include dietary choices and requirements such as vegan, halal, kosher, or gluten-free.
              </p>
              <TagInput
                tags={dietary}
                setTags={setDietary}
                placeholder="e.g. vegan, halal, kosher…"
              />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex items-start gap-4">
            <div className="rounded-xl bg-secondary p-3 text-primary">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-6">
              <div>
                <Label className="text-lg font-semibold">Medical conditions</Label>
                <p className="mb-4 mt-1 text-sm leading-relaxed text-muted-foreground">
                  Add conditions that affect what you eat, such as celiac disease or diabetes.
                </p>
                <TagInput
                  tags={medical}
                  setTags={setMedical}
                  placeholder="e.g. celiac disease, IBS…"
                />
              </div>

              <div className="border-t border-border pt-5">
                <Label className="mb-3 block text-sm font-semibold">Reaction severity level</Label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger className="h-11 w-full rounded-xl bg-card md:w-72">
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
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving…</>
            ) : (
              <><Save className="mr-2 h-5 w-5" /> Save profile</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
