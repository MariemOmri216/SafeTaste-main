import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  ChefHat,
  Clock3,
  Globe2,
  Image as ImageIcon,
  Leaf,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalyzeScan, useScanHistory } from "@/hooks/use-scan";
import { useGenerateRecipes } from "@/hooks/use-recipes";
import { useProfile } from "@/hooks/use-profile";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2048;
const FEATURED_BOWL_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1100&h=900&fit=crop&auto=format&q=85";

export function ScanPage() {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const analyzeMutation = useAnalyzeScan();
  const generateRecipesMutation = useGenerateRecipes();
  const [, setLocation] = useLocation();
  const { data: profile } = useProfile();
  const { data: history, isError: historyError } = useScanHistory();
  const { toast } = useToast();

  useEffect(() => {
    if (!imagePreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const prepareImage = (file?: File) => {
    if (!file) return;

    setFileError(null);
    setImagePreview(null);
    setImageBase64(null);
    analyzeMutation.reset();

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFileError("This image is larger than 10 MB. Choose a smaller photo.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");

      if (!context) {
        setFileError("This photo could not be prepared. Please choose another image.");
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          setFileError("This photo could not be prepared. Please choose another image.");
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          const result = event.target?.result;
          if (typeof result !== "string" || !result.includes(",")) {
            setFileError("This photo could not be read. Please choose another image.");
            return;
          }
          setImageBase64(result.split(",")[1]);
        };
        reader.onerror = () => setFileError("This photo could not be read. Please try another image.");
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.88);
    };
    image.onerror = () => setFileError("This file is not a readable image. Please choose another photo.");
    image.src = previewUrl;
  };

  const handleAnalyze = () => {
    if (!imageBase64) {
      setFileError("Wait for the photo preview to finish loading, then try again.");
      return;
    }
    setFileError(null);
    analyzeMutation.mutate(imageBase64);
  };

  const handleReplaceImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setFileError(null);
    analyzeMutation.reset();
  };

  const handleGenerateRecipes = () => {
    if (!analyzeMutation.data?.ingredients) return;

    generateRecipesMutation.mutate(analyzeMutation.data.ingredients, {
      onSuccess: () => {
        toast({ title: "Recipes generated", description: "Your new ideas are ready to explore." });
        setLocation("/recipes");
      },
    });
  };

  const result = analyzeMutation.data;
  const statusStyles = {
    SAFE: "border-safe/20 bg-safe/5 text-safe",
    CAUTION: "border-caution/25 bg-caution/10 text-caution",
    DANGER: "border-danger/20 bg-danger/5 text-danger",
  };
  const StatusIcon = result?.riskLevel === "SAFE"
    ? ShieldCheck
    : result?.riskLevel === "CAUTION"
      ? AlertCircle
      : AlertTriangle;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col justify-center py-0 lg:py-2">
          <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-primary/10 bg-secondary px-3 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck className="h-4 w-4" />
            DEMONSTRATION FOOD SCANNER
          </div>
          <h1 className="max-w-xl text-3xl font-semibold leading-tight sm:text-5xl">
            Eat with a little more confidence.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-lg">
            Upload a meal photo to preview a simulated sample analysis against your saved food profile. The image is not recognized.
          </p>
          <div className="mt-6 hidden flex-wrap items-center gap-3 lg:flex">
            <Button onClick={() => cameraInputRef.current?.click()} className="h-11 rounded-xl px-5">
              <Camera className="mr-2 h-4 w-4" />
              Scan with camera
            </Button>
            <Button variant="outline" onClick={() => uploadInputRef.current?.click()} className="h-11 rounded-xl bg-card px-5">
              <Upload className="mr-2 h-4 w-4" />
              Upload a photo
            </Button>
          </div>
          <Link href="/profile" className="mt-5 hidden w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary lg:inline-flex">
            <UserRound className="h-4 w-4 text-primary" />
            {profile
              ? `${profile.allergies?.length ?? 0} allergies · ${profile.dietaryRestrictions?.length ?? 0} dietary needs saved`
              : "Set up your food safety profile"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative hidden min-h-48 overflow-hidden rounded-2xl bg-secondary lg:block">
          <img
            src={FEATURED_BOWL_IMAGE}
            alt="A colorful grain bowl with fresh vegetables"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">A more thoughtful way to dine</p>
            <p className="mt-2 max-w-sm font-display text-2xl font-medium leading-snug">
              Know what may be in your meal before the first bite.
            </p>
          </div>
        </div>
      </section>

      <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
      <div className="space-y-5">
      <section id="food-scan" className="scroll-mt-24 space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primary">SIMULATED DEMONSTRATION</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Start a food scan</h2>
          </div>
          <p className="hidden max-w-md text-sm leading-relaxed text-muted-foreground sm:block">
            Upload a photo to select a predefined sample result. No image recognition or real food-safety assessment is performed.
          </p>
        </div>

        <Card
          className={`overflow-hidden rounded-2xl border transition-colors ${
            isDragging ? "border-primary bg-secondary/60" : "border-border bg-card"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            prepareImage(event.dataTransfer.files[0]);
          }}
        >
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              prepareImage(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => {
              prepareImage(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />

          {!imagePreview ? (
            <div className="flex min-h-52 flex-col items-center justify-center px-5 py-8 text-center sm:min-h-80 sm:py-10">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                <ImageIcon className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold">Add a photo of your meal</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Drop an image here, choose one from your device, or take a photo with your camera.
                JPEG, PNG, and WebP up to 10 MB.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={() => cameraInputRef.current?.click()} className="rounded-xl bg-card">
                  <Camera className="mr-2 h-4 w-4" />
                  Take a photo
                </Button>
                <Button variant="outline" onClick={() => uploadInputRef.current?.click()} className="rounded-xl bg-card">
                  <Upload className="mr-2 h-4 w-4" />
                  Browse files
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-64 bg-secondary sm:min-h-80">
                <img
                  src={imagePreview}
                  alt="Preview of the selected meal"
                  className="absolute inset-0 h-full w-full object-contain"
                />
                {analyzeMutation.isPending && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/85 p-6 text-center backdrop-blur-sm">
                    <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
                      <span className="absolute inset-0 animate-ping rounded-full border border-primary/30" />
                      <Sparkles className="h-6 w-6 animate-pulse" />
                    </div>
                    <h3 className="font-display text-xl font-semibold">Preparing a sample result</h3>
                    <p className="mt-2 text-sm text-muted-foreground">Comparing sample ingredients with your profile…</p>
                    <div className="mt-5 h-1.5 w-44 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center p-5 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Photo preview</p>
                <h3 className="mt-2 text-xl font-semibold">Ready for a sample result</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  The uploaded photo is not analyzed. A predefined demonstration sample will be compared with your saved allergies.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                  <Button
                    onClick={handleAnalyze}
                    disabled={!imageBase64 || analyzeMutation.isPending}
                    className="h-11 rounded-xl"
                  >
                    {analyzeMutation.isPending
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing…</>
                      : <><Sparkles className="mr-2 h-4 w-4" />Show sample analysis</>}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleReplaceImage}
                    disabled={analyzeMutation.isPending}
                    className="h-11 rounded-xl bg-card"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Replace
                  </Button>
                </div>
                {fileError && (
                  <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                    {fileError}
                  </p>
                )}
                {analyzeMutation.isError && (
                  <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                    {analyzeMutation.error.message}
                    {/[.!?]$/.test(analyzeMutation.error.message) ? " " : ". "}
                    Please try again.
                  </p>
                )}
                {!imageBase64 && !fileError && (
                  <p className="mt-4 text-xs text-muted-foreground">Preparing a resized copy for analysis…</p>
                )}
              </div>
            </div>
          )}
          {fileError && !imagePreview && (
            <p role="alert" className="border-t border-danger/20 bg-danger/5 px-5 py-3 text-sm text-danger">
              {fileError}
            </p>
          )}
        </Card>
      </section>

      <AnimatePresence>
        {result && !analyzeMutation.isPending && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="space-y-5"
          >
            <div className={`flex items-start gap-4 rounded-2xl border p-5 sm:p-6 ${statusStyles[result.riskLevel]}`}>
              <div className="rounded-xl bg-card/80 p-3">
                <StatusIcon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">DEMONSTRATION / SIMULATED RESULT</p>
                <h2 className="mt-1 text-2xl font-semibold">{result.riskLevel}</h2>
                <p className="mt-2 text-sm leading-relaxed">{result.recommendation}</p>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
              <Card className="rounded-2xl p-5 sm:p-6">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Identified dish</p>
                    <h3 className="mt-1 text-2xl font-semibold">{result.detectedDish}</h3>
                  </div>
                  <Badge variant="secondary" className="shrink-0 rounded-full bg-secondary px-3 py-1">
                    {result.riskLevel}
                  </Badge>
                </div>

                <div className="space-y-5">
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Predefined sample ingredients · not image detection</h4>
                    {result.ingredients.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {result.ingredients.map((ingredient) => (
                          <Badge key={ingredient} variant="secondary" className="rounded-lg bg-secondary px-3 py-1 font-medium">
                            {ingredient}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No ingredients were identified.</p>
                    )}
                  </div>

                  {result.detectedAllergens.length > 0 && (
                    <div className="rounded-xl border border-danger/20 bg-danger/5 p-4">
                      <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-danger">
                        <AlertTriangle className="h-4 w-4" />
                        Potential allergen matches
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.detectedAllergens.map((allergen) => (
                          <Badge key={allergen} variant="destructive" className="rounded-lg">
                            {allergen}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.hiddenRisks.length > 0 && (
                    <div className="rounded-xl border border-caution/25 bg-caution/10 p-4">
                      <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-caution">
                        <AlertCircle className="h-4 w-4" />
                        Possible concerns to check
                      </h4>
                      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-foreground/90">
                        {result.hiddenRisks.map((risk, index) => <li key={`${risk}-${index}`}>{risk}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>

              {result.culturalContext && (
                <Card className="rounded-2xl p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-2">
                    <Globe2 className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">About this dish</h3>
                  </div>
                  <div className="space-y-4">
                    {(result.culturalContext.country || result.culturalContext.originRegion) && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Origin</p>
                        <p className="mt-1 text-sm">
                          {[result.culturalContext.originRegion, result.culturalContext.country].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    )}
                    {result.culturalContext.traditionalContext && (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {result.culturalContext.traditionalContext}
                      </p>
                    )}
                    {result.culturalContext.etiquetteNotes && (
                      <div className="border-l-2 border-primary pl-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Dining notes</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {result.culturalContext.etiquetteNotes}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                This is sample data for demonstration only. The uploaded image was not recognized and this simulated result cannot assess a real meal or guarantee safety. Confirm ingredients and cross-contact with the food provider.
              </p>
              <Button
                onClick={handleGenerateRecipes}
                disabled={generateRecipesMutation.isPending}
                variant="outline"
                className="shrink-0 rounded-xl bg-card"
              >
                {generateRecipesMutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating ideas…</>
                  : <><ChefHat className="mr-2 h-4 w-4" />Create & save sample recipes<ArrowRight className="ml-2 h-4 w-4" /></>}
              </Button>
            </div>
            {generateRecipesMutation.isError && (
              <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                {generateRecipesMutation.error.message}
              </p>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      </div>
      <div className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
        <Card className="rounded-2xl bg-primary p-5 text-primary-foreground sm:p-6">
          <div className="flex items-center gap-2 text-primary-foreground/75">
            <Leaf className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em]">Your food profile</p>
          </div>
          <h2 className="mt-3 text-xl font-semibold">Personalize every scan</h2>
          <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">
            Add allergies, dietary restrictions, or medical conditions to help tailor your analysis.
          </p>
          <Button asChild variant="secondary" className="mt-5 rounded-xl border border-primary/25 bg-secondary text-secondary-foreground hover:bg-secondary/80">
            <Link href="/profile">
              Review profile <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </Card>

        <Card className="rounded-2xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">A record for you</p>
              <h2 className="mt-1 text-xl font-semibold">Recent scans</h2>
            </div>
            <Link href="/history" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {historyError ? (
            <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-5 text-sm text-danger">
              Recent scans couldn’t be loaded. Visit history or refresh to try again.
            </p>
          ) : history && history.length > 0 ? (
            <div className="divide-y divide-border">
              {history.slice(0, 3).map((scan) => {
                const scannedAt = scan.scannedAt ? new Date(scan.scannedAt) : null;
                const scanDate = scannedAt && !Number.isNaN(scannedAt.getTime())
                  ? format(scannedAt, "MMM d, yyyy")
                  : "Date unavailable";
                return (
                  <div key={scan.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{scan.detectedDish || "Unidentified dish"}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock3 className="h-3 w-3" />{scanDate}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 rounded-full">
                      {scan.riskLevel || "REVIEW"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-secondary/60 px-4 py-5 text-sm leading-relaxed text-muted-foreground">
              Your analyzed meals will appear here. Start with a clear photo of your next dish.
            </p>
          )}
        </Card>
      </div>
      </section>
    </div>
  );
}
