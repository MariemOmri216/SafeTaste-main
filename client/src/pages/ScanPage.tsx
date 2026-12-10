import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Image as ImageIcon, AlertTriangle, ShieldCheck, AlertCircle, Sparkles, MapPin, Loader2, ArrowRight, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalyzeScan } from "@/hooks/use-scan";
import { useGenerateRecipes } from "@/hooks/use-recipes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function ScanPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const analyzeMutation = useAnalyzeScan();
  const generateRecipesMutation = useGenerateRecipes();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Convert to base64 and analyze
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result?.toString().split(",")[1];
      if (base64) {
        analyzeMutation.mutate(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateRecipes = () => {
    if (!analyzeMutation.data?.ingredients) return;
    
    generateRecipesMutation.mutate(analyzeMutation.data.ingredients, {
      onSuccess: () => {
        toast({ title: "Recipes Generated!", description: "Redirecting to your recipes..." });
        setLocation("/recipes");
      }
    });
  };

  const riskColors = {
    SAFE: "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400",
    CAUTION: "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400",
    DANGER: "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-400 status-danger",
  };

  const riskIcons = {
    SAFE: ShieldCheck,
    CAUTION: AlertCircle,
    DANGER: AlertTriangle,
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2 mb-8">
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">What's on your plate?</h1>
        <p className="text-muted-foreground text-lg">Snap a photo to analyze ingredients and hidden risks.</p>
      </div>

      {!imagePreview ? (
        <Card 
          className="border-dashed border-2 border-border/60 bg-secondary/30 hover:bg-secondary/60 transition-colors duration-300 cursor-pointer p-12 flex flex-col items-center justify-center min-h-[300px] rounded-3xl"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 shadow-inner">
            <Camera className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-2">Tap to scan dish</h3>
          <p className="text-muted-foreground text-center max-w-xs">Upload a photo from your gallery or take a new one to begin analysis.</p>
        </Card>
      ) : (
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-black/5 aspect-video md:aspect-[21/9] flex items-center justify-center">
          <img src={imagePreview} alt="Dish preview" className="w-full h-full object-cover blur-sm opacity-50 absolute inset-0" />
          <img src={imagePreview} alt="Dish preview" className="max-w-full max-h-full object-contain relative z-10 rounded-xl shadow-2xl" />
          
          {analyzeMutation.isPending && (
            <div className="absolute inset-0 z-20 bg-background/60 backdrop-blur-md flex flex-col items-center justify-center">
              <div className="relative w-24 h-24 flex items-center justify-center mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                <Sparkles className="w-8 h-8 text-primary animate-pulse" />
              </div>
              <h3 className="font-display text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-500 animate-pulse">Analyzing Dish...</h3>
              <p className="text-muted-foreground mt-2">Checking against your profile</p>
            </div>
          )}
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      <AnimatePresence>
        {analyzeMutation.data && !analyzeMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Risk Banner */}
            <div className={`p-6 rounded-3xl border-2 flex items-start sm:items-center gap-4 ${riskColors[analyzeMutation.data.riskLevel]}`}>
              <div className="p-3 bg-white/20 dark:bg-black/20 rounded-2xl backdrop-blur-sm shrink-0">
                {React.createElement(riskIcons[analyzeMutation.data.riskLevel], { className: "w-8 h-8" })}
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wider mb-1">
                  {analyzeMutation.data.riskLevel} TO EAT
                </h2>
                <p className="text-sm font-medium opacity-90">{analyzeMutation.data.recommendation}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dish Info */}
              <Card className="p-6 rounded-3xl shadow-lg border-border/50">
                <h3 className="font-display text-2xl font-bold mb-4">{analyzeMutation.data.detectedDish}</h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Detected Ingredients</h4>
                    <div className="flex flex-wrap gap-2">
                      {analyzeMutation.data.ingredients.map(ing => (
                        <Badge key={ing} variant="secondary" className="px-3 py-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground">{ing}</Badge>
                      ))}
                    </div>
                  </div>

                  {analyzeMutation.data.detectedAllergens.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-destructive mb-2 uppercase tracking-wider flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" /> Allergens Present
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analyzeMutation.data.detectedAllergens.map(alg => (
                          <Badge key={alg} variant="destructive" className="px-3 py-1">{alg}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {analyzeMutation.data.hiddenRisks.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-amber-600 mb-2 uppercase tracking-wider flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" /> Hidden Risks
                      </h4>
                      <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                        {analyzeMutation.data.hiddenRisks.map((risk, i) => (
                          <li key={i}>{risk}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>

              {/* Cultural Context */}
              {analyzeMutation.data.culturalContext && (
                <Card className="p-6 rounded-3xl shadow-lg border-border/50 bg-gradient-to-br from-card to-secondary/30">
                  <div className="flex items-center gap-2 mb-6">
                    <Globe className="w-6 h-6 text-primary" />
                    <h3 className="font-display text-xl font-bold">Cultural Context</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {(analyzeMutation.data.culturalContext.country || analyzeMutation.data.culturalContext.originRegion) && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-foreground">Origin</p>
                          <p className="text-sm text-muted-foreground">
                            {[analyzeMutation.data.culturalContext.originRegion, analyzeMutation.data.culturalContext.country].filter(Boolean).join(", ")}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {analyzeMutation.data.culturalContext.traditionalContext && (
                      <div className="bg-white/50 dark:bg-black/20 p-4 rounded-2xl">
                        <p className="text-sm text-foreground/80 leading-relaxed">
                          {analyzeMutation.data.culturalContext.traditionalContext}
                        </p>
                      </div>
                    )}

                    {analyzeMutation.data.culturalContext.etiquetteNotes && (
                      <div className="border-l-2 border-primary pl-4 py-1">
                        <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">Local Etiquette</p>
                        <p className="text-sm text-muted-foreground">{analyzeMutation.data.culturalContext.etiquetteNotes}</p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>

            {/* Zero Waste Action */}
            <div className="flex justify-end pt-4">
              <Button 
                size="lg" 
                onClick={handleGenerateRecipes}
                disabled={generateRecipesMutation.isPending}
                className="rounded-2xl h-14 px-8 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-1 transition-all group w-full md:w-auto"
              >
                {generateRecipesMutation.isPending ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating Ideas...</>
                ) : (
                  <><Sparkles className="mr-2 h-5 w-5 text-yellow-300" /> Convert to Zero-Waste Recipes <ArrowRight className="ml-2 w-5 h-5 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" /></>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
