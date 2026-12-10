import React, { useEffect, useState } from "react";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, User as UserIcon, ShieldAlert, HeartPulse, Stethoscope } from "lucide-react";

export function ProfilePage() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <UserIcon className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{user?.firstName ? `${user.firstName}'s Profile` : 'Safety Profile'}</h1>
          <p className="text-muted-foreground text-lg">Customize your dietary needs for accurate scan results.</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Allergies Section */}
        <Card className="p-6 md:p-8 rounded-3xl border-border/50 shadow-md">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <Label className="text-xl font-display font-bold">Food Allergies</Label>
              <p className="text-sm text-muted-foreground mt-1 mb-4">List any ingredients that cause allergic reactions.</p>
              <TagInput 
                tags={allergies} 
                setTags={setAllergies} 
                placeholder="e.g. Peanuts, Shellfish, Dairy..." 
              />
            </div>
          </div>
        </Card>

        {/* Dietary Restrictions */}
        <Card className="p-6 md:p-8 rounded-3xl border-border/50 shadow-md">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-600">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <Label className="text-xl font-display font-bold">Dietary Restrictions</Label>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Lifestyle or religious dietary choices.</p>
              <TagInput 
                tags={dietary} 
                setTags={setDietary} 
                placeholder="e.g. Vegan, Halal, Kosher, Keto..." 
              />
            </div>
          </div>
        </Card>

        {/* Medical Conditions & Severity */}
        <Card className="p-6 md:p-8 rounded-3xl border-border/50 shadow-md bg-gradient-to-br from-card to-secondary/30">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div className="flex-1 space-y-6">
              <div>
                <Label className="text-xl font-display font-bold">Medical Conditions</Label>
                <p className="text-sm text-muted-foreground mt-1 mb-4">Conditions that affect your diet (e.g. Celiac, Diabetes).</p>
                <TagInput 
                  tags={medical} 
                  setTags={setMedical} 
                  placeholder="e.g. Celiac Disease, IBS..." 
                />
              </div>
              
              <div className="pt-4 border-t border-border/50">
                <Label className="text-base font-semibold mb-3 block">Reaction Severity Level</Label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger className="w-full md:w-64 h-12 rounded-xl">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low (Mild discomfort)</SelectItem>
                    <SelectItem value="medium">Medium (Moderate reaction)</SelectItem>
                    <SelectItem value="high">High (Anaphylaxis risk)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">This helps tailor the urgency of the Alert System.</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="flex justify-end pt-4">
          <Button 
            size="lg" 
            onClick={handleSave} 
            disabled={updateProfileMutation.isPending}
            className="w-full md:w-auto h-14 px-8 rounded-2xl text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            {updateProfileMutation.isPending ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-5 h-5 mr-2" /> Save Profile</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
